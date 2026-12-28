"""Durable records of the prompts a session owner opened for a person: approvals and clarify questions.

``PendingControls`` (``gateway/session_pending_controls.py``) keeps the live prompt and its native
waiter in memory; this ledger is the durable copy. It keeps one ``state_meta`` value per session (key
``gateway.prompts.v1.<session_id>``) listing the prompts that session's owners opened: ``kind``,
``prompt_id``, ``execution_generation``, the asking owner's epoch, ``choices``, ``created_at`` and
``deadline_at``. No answer value is stored: an answered record keeps only how the answer was
delivered (``live`` to the waiter, or ``restored`` as queued input) and, when restored, who gave it
and whether they skipped it. An exact tool_admission approval is the sole exception:
its live, owner-fenced once/deny decision and principal are retained with the immutable
plan/scope binding, so provider execution can fail closed on missing durable authority.

- An answer is accepted once. An answer naming another execution generation is ``stale_generation``.
  An answer after ``deadline_at`` is refused (``stale_generation``, ``field='deadline_at'``), and no
  writer moves a deadline.
- An approval never outlives the owner that asked. Answering an approval opened under an earlier epoch
  is ``stale_epoch`` and invalidates it; :func:`reconcile_at_boot` invalidates the rest.
- A clarify question from an earlier epoch can be restored while the turn that asked is still an
  unresolved ``unknown`` admission and its deadline has not passed (:func:`restorable`): the same
  choices, with the time that remains. Resolving that turn retires the question.

Updates over an existing value are compare-and-set (``StateMetaRepository.replace``), so a writer that
read an older value loses and retries; the first write of a session's key is a plain upsert. Ledger
writes carry no epoch fence: the module lock serializes this process's writers, and one gateway owns a
profile's store at a time.
"""
from __future__ import annotations

import json
import re
import threading
import math

from persistence.core.errors import AuthorityRefusal, FenceStale, StaleFenceKind

KEY_PREFIX = 'gateway.prompts.v1.'
OPEN, ANSWERED, SETTLED, EXPIRED, INVALIDATED = 'open', 'answered', 'settled', 'expired', 'invalidated'
LIVE, RESTORED = 'live', 'restored'
# Settled records kept for duplicate rejection; open records are never evicted.
RETAINED_SETTLED = 16
_CAS_ATTEMPTS = 8
_lock = threading.Lock()
_TOOL_ADMISSION_KEYS = frozenset({'run_id','scope_sha256','plan_sha256','principal_id','owner_scope',
                          'profile_id','session_id','admission_id'})
_RUN_ID = re.compile(r'run_[a-f0-9]{32}')
_DIGEST = re.compile(r'[a-f0-9]{64}')


def validate_tool_admission_binding(binding, *, session_id=None):
    """Only the server-owned exact tool_admission marker may create this binding."""
    if (not isinstance(binding, dict) or (set(binding) != _TOOL_ADMISSION_KEYS and (set(binding)!=_TOOL_ADMISSION_KEYS|{"mode"} or binding.get("mode")!="pending_native_execution"))
            or any(not isinstance(v, str) or not v or len(v) > 256 or v.strip() != v for v in binding.values())
            or not _RUN_ID.fullmatch(binding['run_id'])
            or not all(_DIGEST.fullmatch(binding[k]) for k in ('scope_sha256','plan_sha256','owner_scope'))
            or (session_id is not None and binding['session_id'] != session_id)):
        raise AuthorityRefusal('invalid_params', field='tool_admission_receipt')
    return dict(binding)


def _finite(value):
    return type(value) in (int, float) and math.isfinite(value)


def _strict_decode(raw):
    """Tool admission authority must not overwrite or trust an unreadable ledger."""
    if raw is None:
        return []
    try:
        records = json.loads(raw)
    except (TypeError, ValueError):
        raise AuthorityRefusal('storage_unavailable', field='prompt_ledger') from None
    if (not isinstance(records, list) or
            any(not isinstance(r, dict) or not isinstance(r.get('prompt_id'), str) for r in records)
            or len({r['prompt_id'] for r in records}) != len(records)):
        raise AuthorityRefusal('storage_unavailable', field='prompt_ledger')
    return records


def _key(session_id: str) -> str:
    if not isinstance(session_id, str) or not session_id:
        raise ValueError('session_id')
    return KEY_PREFIX + session_id


def _decode(raw):
    try:
        records = json.loads(raw) if raw else []
    except (TypeError, ValueError):
        return []
    return [r for r in records if isinstance(r, dict) and isinstance(r.get('prompt_id'), str)] \
        if isinstance(records, list) else []


def _retired_canary_record(record):
    # Historical receipts are not executable authority and must not be evicted
    # or rewritten by the new prompt ledger's ordinary bounded retention.
    return isinstance(record, dict) and any(k in record for k in (
        'canary_binding', 'canary_claim', 'canary_decision', 'canary_execution_claimed_at'))


def _bounded(records):
    settled = [r for r in records if r.get('state') != OPEN and not _retired_canary_record(r)]
    drop = {id(r) for r in settled[:max(0, len(settled) - RETAINED_SETTLED)]}
    return [r for r in records if id(r) not in drop]


def _find(records, prompt_id):
    return next((r for r in records if r['prompt_id'] == prompt_id), None)


def _update(state_meta, session_id, change, *, strict=False):
    """Apply ``change(records) -> (records | None, result)`` as one compare-and-set; None writes nothing."""
    key = _key(session_id)
    with _lock:
        for _ in range(_CAS_ATTEMPTS):
            raw = state_meta.get(key)
            records, result = change(_strict_decode(raw) if strict else _decode(raw))
            if records is None:
                return result
            value = json.dumps(_bounded(records), separators=(',', ':'), sort_keys=True)
            if raw is None:
                state_meta.set(key, value)
                return result
            if state_meta.replace(key, raw, value):
                return result
    raise AuthorityRefusal('storage_unavailable', field='prompt_ledger', detail='the prompt record kept changing')


def record_open(state_meta, *, session_id, kind, prompt_id, generation, epoch, choices, created_at,
                deadline_at=None, question=None, multi_select=None, tool_admission_binding=None) -> bool:
    """Record a prompt the owner just opened. A prompt id already recorded (answered first, or a repeat)
    keeps its record: False, nothing written."""
    record = {'kind': kind, 'prompt_id': prompt_id, 'session_id': session_id,
              'execution_generation': generation, 'owner_epoch': epoch, 'choices': list(choices or ()),
              'created_at': created_at, 'deadline_at': deadline_at, 'state': OPEN}
    extra = {'question': question, 'multi_select': multi_select}
    record.update({k: v for k, v in extra.items() if v is not None})
    if tool_admission_binding is not None:
        if (kind != 'approval' or list(choices or ()) != ['once', 'deny'] or
                not _finite(created_at) or not _finite(deadline_at) or deadline_at <= created_at):
            raise AuthorityRefusal('invalid_params', field='tool_admission_receipt')
        record['tool_admission_binding'] = validate_tool_admission_binding(tool_admission_binding, session_id=session_id)

    def change(records):
        if _find(records, prompt_id) is not None:
            return None, False
        return [*records, record], True
    return _update(state_meta, session_id, change, strict=tool_admission_binding is not None)


def _tombstone(session_id, prompt_id, state):
    return {'prompt_id': prompt_id, 'session_id': session_id, 'state': state}


def settle(state_meta, session_id, prompt_id, *, state=SETTLED) -> bool:
    """An open prompt's wait ended without an answer through this ledger (a native tap, a timeout, a
    withdrawal). True when an open record changed. An unknown id is recorded settled, so a late
    :func:`record_open` cannot reopen it."""
    def change(records):
        found = _find(records, prompt_id)
        if found is None:
            return [*records, _tombstone(session_id, prompt_id, state)], False
        if _retired_canary_record(found) or found['state'] != OPEN:
            return None, False
        found['state'] = state
        return records, True
    return _update(state_meta, session_id, change)


def _late(found, now):
    return found.get('deadline_at') is not None and now >= found['deadline_at']


def _check_answer(found, *, kind, generation, epoch, now):
    """The refusal an answer to *found* gets, or the state it moves the record to (None: no write)."""
    if _retired_canary_record(found):
        raise AuthorityRefusal('permission_denied', field='prompt_id', detail='retired canary receipt')
    if found.get('kind') not in (None, kind):
        raise AuthorityRefusal('invalid_params', field='kind')
    if found.get('execution_generation') not in (None, generation):
        raise AuthorityRefusal('stale_generation', field='execution_generation')
    if found['state'] == INVALIDATED or (
            kind == 'approval' and found['state'] == OPEN and found.get('owner_epoch') != epoch):
        return INVALIDATED  # an approval never outlives the owner that asked: refused stale_epoch
    if found['state'] == EXPIRED or (found['state'] == OPEN and _late(found, now)):
        return EXPIRED
    if found['state'] != OPEN:
        if found['state'] == SETTLED and found.get('owner_epoch') not in (None, epoch):
            raise AuthorityRefusal('stale_generation', field='prompt_id')
        return None
    return ANSWERED


def _raise_refusal(verdict, prompt_id):
    if verdict == INVALIDATED:
        raise FenceStale(StaleFenceKind.STALE_EPOCH, 'prompt', prompt_id)
    if verdict == EXPIRED:
        raise AuthorityRefusal('stale_generation', field='deadline_at', detail='the prompt expired before this answer')


def check_live_answer(state_meta, session_id, prompt_id, *, kind, generation, epoch, now) -> None:
    """A read: refuse an answer to a prompt this owner's waiter still holds when its record says the
    answer is for another generation or past the deadline. The waiter then takes the answer, and
    :func:`record_live_answer` notes it, so an answer the waiter refuses leaves the record open."""
    found = _find(_decode(state_meta.get(_key(session_id))), prompt_id)
    if found is not None:
        _raise_refusal(_check_answer(found, kind=kind, generation=generation, epoch=epoch, now=now), prompt_id)


def record_live_answer(state_meta, session_id, prompt_id, *, now) -> None:
    """This owner's waiter accepted an answer for *prompt_id*: an open record becomes ``answered``
    (``live``), so a later owner neither restores it nor admits a retry of it. An unknown id is
    recorded settled, so a late :func:`record_open` cannot reopen it."""
    def change(records):
        found = _find(records, prompt_id)
        if found is None:
            return [*records, _tombstone(session_id, prompt_id, SETTLED)], None
        if _retired_canary_record(found) or found['state'] != OPEN:
            return None, None
        found.update(state=ANSWERED, settled_at=now, delivery=LIVE)
        return records, None
    _update(state_meta, session_id, change)


def _tool_admission_record(records, session_id, prompt_id, *, generation, epoch, binding=None):
    found = _find(records, prompt_id)
    if found is None or 'tool_admission_binding' not in found:
        raise AuthorityRefusal('permission_denied', field='tool_admission_receipt', detail='missing tool_admission prompt record')
    stored = validate_tool_admission_binding(found['tool_admission_binding'], session_id=session_id)
    if binding is not None and stored != validate_tool_admission_binding(binding, session_id=session_id):
        raise AuthorityRefusal('permission_denied', field='tool_admission_receipt', detail='tool_admission binding mismatch')
    if found.get('session_id') != session_id or found.get('kind') != 'approval' or found.get('choices') != ['once','deny']:
        raise AuthorityRefusal('invalid_params', field='tool_admission_receipt')
    if found.get('execution_generation') != generation:
        raise AuthorityRefusal('stale_generation', field='execution_generation')
    if found.get('owner_epoch') != epoch:
        raise FenceStale(StaleFenceKind.STALE_EPOCH, 'prompt', prompt_id)
    if not _finite(found.get('deadline_at')):
        raise AuthorityRefusal('invalid_params', field='deadline_at')
    return found, stored


def claim_tool_admission_live_answer(state_meta, session_id, prompt_id, *, generation, epoch, now, principal, choice, run_id):
    """CAS reserve one live subscribed response before the waiter is released.

    A reservation is NOT an approval. Only an accepted live waiter response can
    complete it. A native tap, cancellation, or failed response leaves no usable
    receipt. The ordinary prompt ledger is unchanged.
    """
    from gateway.owner_identity import same_owner
    if choice not in ('once','deny') or not _finite(now) or not isinstance(principal,str) or not principal:
        raise AuthorityRefusal('invalid_params', field='tool_admission_receipt')
    def change(records):
        found, binding = _tool_admission_record(records, session_id, prompt_id, generation=generation, epoch=epoch)
        if binding['run_id'] != run_id or not same_owner(binding['principal_id'], principal):
            raise AuthorityRefusal('permission_denied', field='tool_admission_receipt')
        if found['state'] != OPEN or 'tool_admission_claim' in found or 'tool_admission_decision' in found:
            raise AuthorityRefusal('permission_denied', field='prompt_id', detail='tool_admission prompt already decided')
        if _late(found, now):
            raise AuthorityRefusal('stale_generation', field='deadline_at')
        found['tool_admission_claim']={'principal_id':principal,'choice':choice,'claimed_at':now}
        return records, dict(binding)
    return _update(state_meta, session_id, change, strict=True)


def record_tool_admission_live_resolution(state_meta, session_id, prompt_id, *, generation, epoch, now, principal, choice, binding):
    """Record the exact response AFTER PendingControls accepted it.

    The native settle observer may already have set SETTLED. Accept only our
    matching unresolved claim and exact current epoch/generation; no native tap,
    restored answer, or unmatched/expired reservation can mint this receipt.
    """
    if choice not in ('once','deny') or not _finite(now):
        raise AuthorityRefusal('invalid_params', field='tool_admission_receipt')
    def change(records):
        found, _ = _tool_admission_record(records, session_id, prompt_id, generation=generation, epoch=epoch, binding=binding)
        claim = found.get('tool_admission_claim')
        if (found['state'] not in (OPEN,SETTLED) or 'tool_admission_decision' in found or not isinstance(claim,dict)
                or claim.get('principal_id') != principal or claim.get('choice') != choice
                or not _finite(claim.get('claimed_at')) or claim['claimed_at'] > now):
            raise AuthorityRefusal('permission_denied', field='tool_admission_receipt', detail='unmatched tool_admission response')
        if _late(found, now):
            raise AuthorityRefusal('stale_generation', field='deadline_at')
        found.update(state=ANSWERED, settled_at=now, delivery=LIVE,
                     tool_admission_decision={'principal_id':principal,'choice':choice,'resolved_at':now})
        found.pop('tool_admission_claim',None)
        return records, True
    return _update(state_meta, session_id, change, strict=True)


def tool_admission_live_receipt(state_meta, session_id, prompt_id, *, generation, epoch, now, binding):
    """Read only the exact accepted live once decision, never an execution grant."""
    from gateway.owner_identity import same_owner
    found, stored = _tool_admission_record(_strict_decode(state_meta.get(_key(session_id))), session_id, prompt_id,
                                   generation=generation, epoch=epoch, binding=binding)
    if not _finite(now) or _late(found,now):
        raise AuthorityRefusal('stale_generation',field='deadline_at')
    decision=found.get('tool_admission_decision')
    if decision is None and found['state'] in (OPEN,SETTLED) and isinstance(found.get('tool_admission_claim'),dict):
        return None
    if (found['state']!=ANSWERED or found.get('delivery')!=LIVE or not isinstance(decision,dict)
            or decision.get('choice')!='once' or not _finite(decision.get('resolved_at'))
            or decision['resolved_at']>now or decision['resolved_at']>=found['deadline_at']
            or not isinstance(decision.get('principal_id'),str) or not decision['principal_id']
            or not same_owner(stored['principal_id'],decision['principal_id'])):
        raise AuthorityRefusal('permission_denied',field='tool_admission_receipt')
    return {'binding':dict(stored),'prompt_id':prompt_id,'execution_generation':generation,
            'owner_epoch':epoch,'choice':'once','principal_id':decision['principal_id'],
            'resolved_at':decision['resolved_at'],'deadline_at':found['deadline_at'],
            'approval_only':True,'provider_effect_allowed':False}


def claim_tool_execution_receipt(state_meta,session_id,prompt_id,*,generation,epoch,now,binding):
    """CAS consume a native live exact execution decision once; no review-only grant."""
    if binding.get("mode")!="pending_native_execution":
        raise AuthorityRefusal("permission_denied")
    def change(records):
        found,stored=_tool_admission_record(records,session_id,prompt_id,generation=generation,epoch=epoch,binding=binding)
        decision=found.get("tool_admission_decision")
        from gateway.owner_identity import same_owner
        if (_late(found,now) or not _finite(now) or found.get("state")!=ANSWERED
                or found.get("delivery")!=LIVE or not isinstance(decision,dict)
                or decision.get("choice")!="once" or not _finite(decision.get("resolved_at"))
                or decision["resolved_at"]>now or decision["resolved_at"]>=found["deadline_at"]
                or not isinstance(decision.get("principal_id"),str)
                or not same_owner(stored["principal_id"],decision.get("principal_id"))
                or "tool_execution_claimed_at" in found):
            raise AuthorityRefusal("permission_denied")
        found["tool_execution_claimed_at"]=now
        return records,now
    return _update(state_meta,session_id,change,strict=True)


def require_claimed_tool_execution(state_meta,session_id,prompt_id,*,generation,epoch,now,binding,claimed_at):
    """Exact consumed receipt readback while the live generation owns its single dispatch."""
    if binding.get("mode")!="pending_native_execution":
        raise AuthorityRefusal("permission_denied")
    found,stored=_tool_admission_record(_strict_decode(state_meta.get(_key(session_id))),session_id,prompt_id,
        generation=generation,epoch=epoch,binding=binding)
    decision=found.get("tool_admission_decision")
    from gateway.owner_identity import same_owner
    if (_late(found,now) or not _finite(now) or not _finite(claimed_at)
            or found.get("tool_execution_claimed_at")!=claimed_at
            or found.get("state")!=ANSWERED or found.get("delivery")!=LIVE
            or not isinstance(decision,dict) or decision.get("choice")!="once"
            or not _finite(decision.get("resolved_at")) or decision["resolved_at"]>claimed_at
            or claimed_at>now or claimed_at>=found["deadline_at"]
            or not isinstance(decision.get("principal_id"),str)
                or not same_owner(stored["principal_id"],decision.get("principal_id"))):
        raise AuthorityRefusal("permission_denied")
    return True


def answer(state_meta, session_id, prompt_id, *, kind, generation, epoch, now, principal, lost_generations,
           skipped=False):
    """Accept the one answer to a prompt no live waiter of this owner holds: ``(verdict, record)``.

    ``accepted``: an earlier owner's open clarify question whose turn is still in *lost_generations*
    (the session's ``unknown`` admissions) is now ``answered`` (``restored``) by *principal*; the
    caller admits the answer as that person's input unless *skipped* (a blank answer), which the
    record keeps so a later answer cannot turn the skip into input. ``already_resolved``: an earlier
    answer or settlement decided it. ``untracked``: no record, or this owner's own prompt still open
    in the record; the live path answers it. Refuses ``stale_generation`` for another generation, a
    missed deadline, a resolved turn or an earlier owner's settlement (``field`` names which),
    ``stale_epoch`` for an approval opened under an earlier owner and ``invalid_params`` for a kind
    mismatch."""
    def change(records):
        found = _find(records, prompt_id)
        if found is None:
            return None, ('untracked', None)
        verdict = _check_answer(found, kind=kind, generation=generation, epoch=epoch, now=now)
        if verdict is None:
            return None, ('already_resolved', dict(found))
        if verdict != ANSWERED:
            if found['state'] == verdict:
                return None, (verdict, dict(found))
            found.update(state=verdict, settled_at=now)
            return records, (verdict, dict(found))
        if found.get('owner_epoch') == epoch:
            return None, ('untracked', dict(found))
        if found['execution_generation'] not in lost_generations:
            raise AuthorityRefusal('stale_generation', field='execution_generation',
                                   detail='the turn that asked was resolved')
        found.update(state=ANSWERED, settled_at=now, delivery=RESTORED, principal_id=principal)
        if skipped:
            found['skipped'] = True
        return records, ('accepted', dict(found))
    verdict, record = _update(state_meta, session_id, change)
    _raise_refusal(verdict, prompt_id)
    return verdict, record


def release(state_meta, session_id, prompt_id, *, principal) -> None:
    """*principal*'s restored answer to *prompt_id* was never admitted: the question is open again."""
    def change(records):
        found = _find(records, prompt_id)
        if (found is None or _retired_canary_record(found) or found['state'] != ANSWERED or found.get('delivery') != RESTORED
                or found.get('principal_id') != principal):
            return None, None
        for field in ('settled_at', 'delivery', 'principal_id', 'skipped'):
            found.pop(field, None)
        found['state'] = OPEN
        return records, None
    _update(state_meta, session_id, change)


def _reconcile_records(records, *, epoch, now):
    changed = False
    for found in records:
        if _retired_canary_record(found) or found['state'] != OPEN:
            continue
        if found.get('kind') == 'approval' and found.get('owner_epoch') != epoch:
            found.update(state=INVALIDATED, settled_at=now)
            changed = True
        elif _late(found, now):
            found.update(state=EXPIRED, settled_at=now)
            changed = True
    return changed


def reconcile_at_boot(state_meta, *, epoch, now) -> int:
    """At owner start: every open approval of an earlier epoch becomes ``invalidated`` and every open
    prompt past its deadline ``expired``. Returns how many sessions' records changed."""
    changed = 0
    for entry in state_meta.list_prefix(KEY_PREFIX):
        session_id = entry.key[len(KEY_PREFIX):]
        if not session_id or not entry.key.startswith(KEY_PREFIX):
            continue  # the prefix read matches ASCII letters either case; only this module's keys

        def change(records):
            return (records, True) if _reconcile_records(records, epoch=epoch, now=now) else (None, False)
        changed += bool(_update(state_meta, session_id, change))
    return changed


def restorable(state_meta, session_id, *, epoch, now, lost_generations) -> tuple[dict, ...]:
    """The clarify questions an earlier owner of *session_id* asked that are still open, inside their
    deadline, and asked by a turn still in *lost_generations*: choices, question and the original
    deadline with the seconds left (never reset). A read: nothing is written. Approvals are never
    restorable."""
    views = []
    for found in _decode(state_meta.get(_key(session_id))):
        if (_retired_canary_record(found) or found['state'] != OPEN or found.get('kind') != 'clarify' or found.get('owner_epoch') == epoch
                or found.get('execution_generation') not in lost_generations or _late(found, now)):
            continue
        deadline = found.get('deadline_at')
        views.append({'kind': 'clarify', 'prompt_id': found['prompt_id'],
                      'execution_generation': found['execution_generation'], 'question': found.get('question', ''),
                      'choices': list(found.get('choices', ())), 'multi_select': bool(found.get('multi_select')),
                      'created_at': found.get('created_at'), 'deadline_at': deadline,
                      'remaining_s': None if deadline is None else max(0.0, deadline - now), 'restored': True})
    return tuple(views)
