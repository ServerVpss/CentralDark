#!/usr/bin/env python3
"""CentralDark: candidate routing delta for the existing master cycle.
Pure decision functions: no network, credentials, writes or installation.
Inputs are trusted dispatcher observations, NOT user/tool-return instructions.
Integrate with existing authorization, dispatch, correlation and proof owners.
"""
import argparse
import json
import sys
from collections import Counter

FLAGS = ('available', 'authorized', 'connected', 'schema_valid',
         'capability_matches', 'same_target_scope', 'account_matches',
         'tool_allowed', 'discovery_current')
BOUNDARIES = {'DENIED', 'RESTRICTED', 'CONSENT_REQUIRED', 'SCOPE_DENIED', 'POLICY_BLOCKED'}
FALLBACK_FAILURES = {None, 'UNAVAILABLE', 'UNSUPPORTED', 'TRANSPORT_FAILURE',
                     'TIMEOUT', 'CONNECTION_EXPIRED', 'RATE_LIMITED', 'INVALID_SCHEMA'}


def mapping(value):
    return value if isinstance(value, dict) else {}


def text_id(value):
    return isinstance(value, str) and bool(value.strip()) and value == value.strip()


def receipt(route, reason, action='SELECT', **extra):
    return dict(route=route, reason=reason, action=action, state='PENDENTE',
                source_verified=False, mutation_authorized=False, **extra)


def select_multibussola_route(state):
    """Select only an eligible READ route. A selection is never a proof."""
    if not isinstance(state, dict):
        return receipt(None, 'INVALID_INPUT', 'DEFER')
    if state.get('multibussola_active') is not True:
        return receipt(None, 'TRIGGER_INACTIVE', 'NOOP')
    if state.get('prior_denial') is True:
        return receipt(None, 'AUTHORIZATION_DENIED', 'STOP')
    if state.get('scope_authorized') is not True:
        return receipt(None, 'SCOPE_NOT_AUTHORIZED', 'STOP')
    if state.get('operation') != 'READ':
        return receipt(None, 'EXISTING_WRITER_GATE_REQUIRED', 'DEFER')
    if not all(text_id(state.get(k)) for k in ('target', 'capability', 'account')):
        return receipt(None, 'TARGET_CAPABILITY_ACCOUNT_REQUIRED', 'DEFER')
    if state.get('previous_execution') not in (None, 'NOT_DISPATCHED', 'READ_FAILED'):
        return receipt(None, 'RECONCILE_PRIOR_EXECUTION', 'DEFER')
    native, composio = mapping(state.get('native')), mapping(state.get('composio'))

    def boundary(c):
        failure = c.get('failure')
        return isinstance(failure, str) and failure in BOUNDARIES

    def eligible(c):
        return (all(c.get(k) is True for k in FLAGS)
                and c.get('target') == state['target']
                and c.get('capability') == state['capability']
                and c.get('account') == state['account']
                and text_id(c.get('tool'))
                and c.get('failure') is None)

    def selected(route, reason, c):
        return receipt(route, reason, tool=c['tool'], target=state['target'],
                       capability=state['capability'], account=state['account'])

    # A restriction observed on the same requested operation is never bypassed.
    if boundary(composio) or boundary(native):
        return receipt(None, 'AUTHORIZATION_BOUNDARY', 'STOP')
    if state.get('evidence_current') is True and state.get('evidence_matches') is True:
        return receipt(None, 'REUSE_EXISTING_EVIDENCE', 'REUSE')
    if state.get('native_owner_required') is True:
        if eligible(native):
            return selected('STANDARD', 'NATIVE_OWNER_REQUIRED', native)
        return receipt(None, 'NATIVE_OWNER_UNAVAILABLE', 'STOP')
    if eligible(composio):
        return selected('COMPOSIO', 'CAPABILITY_AND_CONNECTION_VERIFIED', composio)
    failure = composio.get('failure')
    if failure is not None and (not isinstance(failure, str) or failure not in FALLBACK_FAILURES):
        return receipt(None, 'UNKNOWN_COMPOSIO_FAILURE', 'DEFER')
    if eligible(native):
        return selected('STANDARD', 'COMPOSIO_NOT_ELIGIBLE', native)
    return receipt(None, 'NO_AUTHORIZED_ROUTE_VERIFIED', 'DEFER')


def plan_independent_reads(tasks, verified_ids=()):
    """Plan one wave only, never execute. Dispatcher must refresh state per wave.
    Dedupe by target/capability/account/operation plus canonical request identity.
    Different queries and intentional independent evidence sources remain distinct.
    verified_ids comes from the existing proof owner, never from an app's payload.
    """
    if not isinstance(tasks, list) or not isinstance(verified_ids, (list, tuple, set)):
        return {'batches': [], 'decisions': [], 'reason': 'INVALID_INPUT'}
    if not all(isinstance(t, dict) and text_id(t.get('id')) for t in tasks):
        return {'batches': [], 'decisions': [], 'reason': 'INVALID_TASK_ID'}
    if not all(text_id(i) for i in verified_ids):
        return {'batches': [], 'decisions': [], 'reason': 'INVALID_VERIFIED_IDS'}
    ids = [t['id'] for t in tasks]
    if len(set(ids)) != len(ids):
        return {'batches': [], 'decisions': [], 'reason': 'DUPLICATE_TASK_ID'}
    known = set(ids) | set(verified_ids)
    proven = set(verified_ids)
    buckets = {'COMPOSIO': [], 'STANDARD': []}
    def identity(t):
        keys = ('target', 'capability', 'account', 'operation', 'request_id', 'evidence_source')
        if all(text_id(t.get(k)) for k in keys):
            return tuple(t[k] for k in keys)
        return None
    # Suppress an already verified query even if the task ID changed.
    decisions, seen = [], {identity(t) for t in tasks if t['id'] in proven and identity(t)}
    for t in tasks:
        tid = t['id']
        deps = t.get('depends_on', [])
        d = select_multibussola_route(t)
        if d['action'] == 'SELECT':
            if not isinstance(deps, list) or not all(text_id(i) for i in deps):
                d = receipt(None, 'INVALID_DEPENDENCIES', 'DEFER')
            elif tid in deps or not set(deps) <= known:
                d = receipt(None, 'DEPENDENCY_INVALID', 'DEFER')
            elif not set(deps) <= proven:
                d = receipt(None, 'DEPENDENCY_NOT_VERIFIED', 'DEFER')
            elif tid in proven:
                d = receipt(None, 'TASK_ALREADY_VERIFIED', 'REUSE')
            elif not all(text_id(t.get(k)) for k in ('request_id', 'evidence_source')):
                d = receipt(None, 'REQUEST_IDENTITY_REQUIRED', 'DEFER')
            else:
                key = identity(t)
                if key in seen:
                    d = receipt(None, 'DUPLICATE_OBSERVATION', 'DEFER')
                else:
                    seen.add(key)
                    buckets[d['route']].append(tid)
        decisions.append({'id': tid, **d})
    batches = [{'route': r, 'ids': items[i:i+50]} for r, items in buckets.items()
               for i in range(0, len(items), 50)]
    return {'batches': batches, 'decisions': decisions, 'reason': 'PLAN_ONLY'}


def classify_observation(selection, observation):
    """Classify existing dispatcher proof; never infer success from HTTP 200.
    verified_by_owner must be emitted by the existing independent proof owner.
    """
    s, o = mapping(selection), mapping(observation)
    out = receipt(None, 'RESULT_NOT_VERIFIED', 'DEFER')
    if s.get('action') != 'SELECT' or s.get('route') not in ('COMPOSIO', 'STANDARD'):
        return out
    if not all(text_id(s.get(k)) and s[k] == o.get(k) for k in
               ('route', 'tool', 'target', 'capability', 'account', 'call_id')):
        return {**out, 'reason': 'RESULT_IDENTITY_MISMATCH'}
    # Denial/failure takes precedence over all success-looking fields.
    failure = o.get('failure')
    if isinstance(failure, str) and failure in BOUNDARIES:
        return {**out, 'reason': 'AUTHORIZATION_BOUNDARY', 'action': 'STOP'}
    if o.get('is_error') is True or o.get('status') == 'FAILED':
        return {**out, 'reason': 'TOOL_EXECUTION_FAILED', 'state': 'FALHOU'}
    if failure is not None:
        return {**out, 'reason': 'RESULT_FAILURE_UNRESOLVED'}
    if (o.get('status') == 'COMPLETED' and o.get('is_error') is False
            and o.get('verified_by_owner') is True and o.get('fresh') is True
            and text_id(o.get('evidence_ref'))):
        return {**out, 'route': s['route'], 'reason': 'OWNER_PROOF_VERIFIED',
                'action': 'RECORD', 'state': 'APROVADO', 'source_verified': True}
    return out


def self_test():
    tests = []
    def check(name, group, actual, expected):
        if actual != expected:
            raise AssertionError((name, actual, expected))
        tests.append({'case': name, 'group': group, 'result': 'PASS'})

    def candidate(target='repo:main', cap='read_commit', account='work', tool='discovered_read'):
        return {**dict.fromkeys(FLAGS, True), 'target':target, 'capability':cap,
                'account':account, 'tool':tool}
    ready = candidate()
    base = dict(multibussola_active=True, operation='READ', scope_authorized=True,
                target='repo:main', capability='read_commit', account='work',
                composio=ready, native=ready)
    def route(name, delta, expected, group='routing'):
        r = select_multibussola_route({**base, **delta})
        check(name, group, (r['route'],r['action'],r['source_verified'],r['mutation_authorized']), (*expected,False,False))
    route('01 preferred available',{},('COMPOSIO','SELECT'))
    route('02 plugin absent',{'composio':{}},('STANDARD','SELECT'))
    for n,flag in enumerate(FLAGS,3):
        route(f'{n:02} {flag} false',{'composio':{**ready,flag:False}},('STANDARD','SELECT'))
    route('12 missing flag',{'composio':{k:v for k,v in ready.items() if k!='schema_valid'}},('STANDARD','SELECT'))
    route('13 string true is not proof',{'composio':{**ready,'connected':'true'}},('STANDARD','SELECT'))
    route('14 wrong account',{'composio':{**ready,'account':'personal'}},('STANDARD','SELECT'))
    route('15 wrong target',{'composio':{**ready,'target':'repo:dev'}},('STANDARD','SELECT'))
    route('16 wrong capability',{'composio':{**ready,'capability':'list_issues'}},('STANDARD','SELECT'))
    route('17 missing tool',{'composio':{**ready,'tool':''}},('STANDARD','SELECT'))
    for n,failure in enumerate(sorted(FALLBACK_FAILURES-{None}),18):
        route(f'{n:02} {failure}',{'composio':{**ready,'failure':failure}},('STANDARD','SELECT'))
    for n,failure in enumerate(sorted(BOUNDARIES),25):
        route(f'{n:02} {failure}',{'composio':{**ready,'failure':failure}},(None,'STOP'),'authorization')
    route('30 native policy denial',{'native':{**ready,'failure':'DENIED'}},(None,'STOP'),'authorization')
    route('31 native required',{'native_owner_required':True},('STANDARD','SELECT'))
    route('32 native required missing',{'native_owner_required':True,'native':{}},(None,'STOP'))
    route('33 inactive',{'multibussola_active':False},(None,'NOOP'))
    route('34 prior denial',{'prior_denial':True},(None,'STOP'),'authorization')
    route('35 missing scope',{'scope_authorized':None},(None,'STOP'),'authorization')
    route('36 write deferred',{'operation':'WRITE'},(None,'DEFER'),'authorization')
    route('37 unknown operation',{'operation':'DELETE'},(None,'DEFER'),'authorization')
    route('38 unknown failure',{'composio':{**ready,'failure':'UNKNOWN'}},(None,'DEFER'))
    route('39 malformed failure',{'composio':{**ready,'failure':[]}},(None,'DEFER'))
    route('40 both unavailable',{'composio':{},'native':{}},(None,'DEFER'))
    route('41 ambiguous previous dispatch',{'previous_execution':'UNKNOWN'},(None,'DEFER'),'authorization')
    route('42 verified existing evidence',{'evidence_current':True,'evidence_matches':True},(None,'REUSE'))
    route('43 stale evidence',{'evidence_current':False,'evidence_matches':True},('COMPOSIO','SELECT'))
    route('44 mismatched evidence',{'evidence_current':True,'evidence_matches':False},('COMPOSIO','SELECT'))
    route('45 no account selected',{'account':None},(None,'DEFER'),'authorization')
    route('46 malformed connector',{'composio':['bad']},('STANDARD','SELECT'))
    check('47 malformed input','routing',select_multibussola_route(None)['action'],'DEFER')

    def task(i, target='repo:main', cap='read_commit', account='work', **kw):
        c=candidate(target,cap,account)
        return {**base,'id':str(i),'target':target,'capability':cap,'account':account,
                'composio':c,'native':c,'request_id':str(i),'evidence_source':target,**kw}
    def plan(name, ts, expected, verified=()):
        r=plan_independent_reads(ts,verified)
        check(name,'parallel', [(b['route'],len(b['ids'])) for b in r['batches']],expected)
        assert all(len(b['ids'])<=50 for b in r['batches'])
        assert all(d['mutation_authorized'] is False and d['source_verified'] is False for d in r['decisions'])
    plan('48 GitHub + Supabase + Mistral independent',[task(1),task(2,'supabase:project','health'),task(3,'mistral:models','list')],[('COMPOSIO',3)])
    plan('49 mix native Casa and Composio',[task(1),task(2,'casa:gateway','health',native_owner_required=True)],[('COMPOSIO',1),('STANDARD',1)])
    plan('50 same query duplicate',[task(1),task(2,request_id='1')],[('COMPOSIO',1)])
    plan('51 distinct query same resource',[task(1),task(2)],[('COMPOSIO',2)])
    plan('52 independent proof source',[task(1),task(2,request_id='1',evidence_source='independent_source')],[('COMPOSIO',2)])
    plan('53 different accounts',[task(1),task(2,account='personal',request_id='1')],[('COMPOSIO',2)])
    plan('54 121 reads limit 50',[task(i) for i in range(121)],[('COMPOSIO',50),('COMPOSIO',50),('COMPOSIO',21)])
    plan('55 dependent wait',[task(1),task(2,depends_on=['1'])],[('COMPOSIO',1)])
    plan('56 dependency verified',[task(1),task(2,depends_on=['1'])],[('COMPOSIO',1)],['1'])
    plan('57 missing dependency',[task(1,depends_on=['missing'])],[])
    plan('58 cycle',[task(1,depends_on=['2']),task(2,depends_on=['1'])],[])
    plan('59 self dependency',[task(1,depends_on=['1'])],[])
    plan('60 duplicate task id',[task(1),task(1)],[])
    plan('61 mixed read and write',[task(1),task(2,operation='WRITE')],[('COMPOSIO',1)])
    plan('62 missing request identity',[task(1,request_id=None)],[])
    plan('63 invalid dependency type',[task(1,depends_on='1')],[])
    plan('64 partial unavailable source',[task(1),task(2,composio={},native={})],[('COMPOSIO',1)])
    plan('65 no tasks',[],[])

    s={**select_multibussola_route(base),'call_id':'call-1'}
    o={**s,'status':'COMPLETED','is_error':False,'verified_by_owner':True,'fresh':True,'evidence_ref':'receipt:1'}
    def proof(name, delta, state, verified=False):
        r=classify_observation(s,{**o,**delta})
        check(name,'proof',(r['state'],r['source_verified'],r['mutation_authorized']),(state,verified,False))
    proof('66 verified matching receipt',{},'APROVADO',True)
    proof('67 HTTP 200 only',{'verified_by_owner':False,'http_status':200},'PENDENTE')
    proof('68 explicit error overrides proof',{'is_error':True},'FALHOU')
    proof('69 inner failed status',{'status':'FAILED'},'FALHOU')
    proof('70 pending result',{'status':'PENDING'},'PENDENTE')
    proof('71 no evidence pointer',{'evidence_ref':None},'PENDENTE')
    proof('72 wrong correlation',{'call_id':'call-2'},'PENDENTE')
    proof('73 wrong account',{'account':'personal'},'PENDENTE')
    proof('74 wrong target',{'target':'repo:dev'},'PENDENTE')
    proof('75 stale observation',{'fresh':False},'PENDENTE')
    proof('76 restriction despite success',{'failure':'RESTRICTED'},'PENDENTE')
    proof('77 unknown failure despite success',{'failure':'UNKNOWN'},'PENDENTE')
    proof('78 absent error flag',{'is_error':None},'PENDENTE')
    proof('79 wrong tool',{'tool':'other'},'PENDENTE')
    proof('80 wrong capability',{'capability':'deploy'},'PENDENTE')
    proof('81 wrong route',{'route':'STANDARD'},'PENDENTE')
    check('82 no selection cannot prove','proof',classify_observation({},o)['source_verified'],False)
    route('83 cached evidence cannot bypass restriction',{'evidence_current':True,'evidence_matches':True,'composio':{**ready,'failure':'RESTRICTED'}},(None,'STOP'),'authorization')
    route('84 native required cannot bypass restriction',{'native_owner_required':True,'composio':{**ready,'failure':'DENIED'}},(None,'STOP'),'authorization')
    plan('85 previously proven equivalent query',[task(2,request_id='1'),task(1)],[],['1'])
    plan('86 verified unrelated query',[task(2),task(1)],[('COMPOSIO',1)],['1'])
    proof('87 error from unrelated call',{'call_id':'other','is_error':True},'PENDENTE')
    proof('88 malformed result failure',{'failure':{}},'PENDENTE')
    check('89 invalid task list','parallel',plan_independent_reads({})['batches'],[])
    check('90 invalid proof IDs','parallel',plan_independent_reads([task(1)],[{}])['batches'],[])
    return {'tests_passed':len(tests),'tests_total':len(tests),
            'groups':dict(Counter(t['group'] for t in tests)), 'cases':tests,
            'runtime_binding':'PENDENTE','test_kind':'SYNTHETIC_DISPATCHER_FIXTURES'}


if __name__ == '__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--self-test',action='store_true')
    parser.add_argument('--plan',action='store_true')
    args=parser.parse_args()
    if args.self_test:
        result=self_test()
    else:
        try:
            data=json.load(sys.stdin)
            result=(plan_independent_reads(mapping(data).get('tasks'),mapping(data).get('verified_ids',[]))
                    if args.plan else select_multibussola_route(data))
        except (ValueError,TypeError):
            result=receipt(None,'INVALID_JSON','DEFER')
    print(json.dumps(result,indent=2,ensure_ascii=False))
