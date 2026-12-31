#!/usr/bin/env python3
"""CentralDark 🔏 !RASTRO fiscal.

TRACE_PRESENT != TRACE_VALID
RESPONSE_WITHOUT_TRACE=INVALID

Reads a response/receipt/report, extracts trace claims and verifies them against
GitHub. The verifier is fail-closed:

PASS    = the cited evidence was reconstructed and matched.
FAIL    = contrary evidence was observed.
UNKNOWN = GitHub/network/tool evidence was unavailable or insufficient.

This is a verifier, not a second judge/owner. Canonical owner:
docs/ARQUITETURA/CENTRALDARK-TRIGGER-FABRIC/RASTRO.md
"""

from __future__ import annotations

import argparse
import base64
import hashlib
import json
import re
import subprocess
from datetime import UTC, datetime
import sys
import urllib.parse
from dataclasses import dataclass, asdict
from pathlib import Path
from typing import Any, Iterable, Optional


SHA_RE = re.compile(r"(?<![0-9a-f])([0-9a-f]{7,40})(?![0-9a-f])", re.IGNORECASE)
COMMIT_URL_RE = re.compile(
    r"https://github\.com/(?P<owner>[^/\s]+)/(?P<repo>[^/\s]+)/commit/(?P<sha>[0-9a-f]{7,40})",
    re.IGNORECASE,
)
BLOB_URL_RE = re.compile(
    r"https://github\.com/(?P<owner>[^/\s]+)/(?P<repo>[^/\s]+)/blob/(?P<ref>[^/\s]+)/(?P<path>[^\s)#]+)",
    re.IGNORECASE,
)
PATH_FIELD_RE = re.compile(r"(?im)^\s*(?:PATH|CAMINHO)\s*[:=]\s*[`\"']?(?P<value>[^\n`\"']+)")
SHA_FIELD_RE = re.compile(r"(?im)^\s*(?:COMMIT_SHA|SHA|COMMIT)\s*[:=]\s*[`\"']?(?P<value>[0-9a-f]{7,40})")
LINK_FIELD_RE = re.compile(r"(?im)^\s*(?:LINK|URL)\s*[:=]\s*(?P<value>https://github\.com/\S+)")
READBACK_FIELD_RE = re.compile(r"(?im)^\s*(?:READBACK|READBACK_NEEDLE|PROVA_DE_LEITURA)\s*[:=]\s*[`\"']?(?P<value>[^\n]+)")
MEMORY_LOCATION_RE = re.compile(r"(?im)^\s*(?:MEMORY_LOCATION|MEMORIA_LOCAL|MEMÓRIA_LOCAL|MEMORY_PATH)\s*[:=]\s*(?P<value>\S.+)$")
LEDGER_REF_RE = re.compile(r"(?im)^\s*(?:LEDGER_REF|LIVRO_RAZAO|LIVRO-RAZÃO)\s*[:=]\s*(?P<value>\S.+)$")
CURRENT_MAIN_RE = re.compile(r"(?im)^\s*(?:CURRENT_MAIN|MAIN_HEAD|HEAD_CURRENT)\s*[:=]\s*[`\"']?(?P<value>[0-9a-f]{7,40})")

WRITE_CLAIM_RE = re.compile(
    r"\b(gravei|gravado|salvei|salvo|publiquei|publicado|commitei|commitado|"
    r"escrevi|escrito|atualizei|atualizado|criei|criado|wrote|saved|published|committed|updated|created)\b",
    re.IGNORECASE,
)
MEMORY_CLAIM_RE = re.compile(
    r"\b(mem[oó]ria|memory)\b.*\b(salvei|salvo|gravei|gravado|guardei|guardado|saved|stored|wrote)\b|"
    r"\b(salvei|salvo|gravei|gravado|guardei|guardado|saved|stored|wrote)\b.*\b(mem[oó]ria|memory)\b",
    re.IGNORECASE,
)
DIRECT_MAIN_RE = re.compile(r"\b(main)\b", re.IGNORECASE)
MEASURABLE_CURRENT_UNKNOWN_RE = re.compile(
    r"(?:CURRENT_MAIN(?:_SHA)?|MAIN_HEAD|HEAD_CURRENT).{0,120}"
    r"(?:UNKNOWN|NOT[_ -]?YET[_ -]?MEASURED|NAO\s+MEDID|NÃO\s+MEDID|A\s+REMEDIR|POR\s+MEDIR)",
    re.IGNORECASE | re.DOTALL,
)
LEDGER_CURRENT_CONTEXT_RE = re.compile(
    r"(?:#1757|#1562|PR[- _]?M[ÃA]E).{0,500}"
    r"(?:CURRENT_MAIN(?:_SHA)?|HEAD\s+ATUAL|MAIN\s+(?:AGORA|ATUAL|CORRENTE)|CORRENTE)",
    re.IGNORECASE | re.DOTALL,
)
NOT_LOCATED_COMMENT_RE = re.compile(
    r"(?:NOT[_ -]?YET[_ -]?LOCATED|N[AÃ]O\s+LOCALIZAD[OA]).{0,180}(?P<after>\d{6,})"
    r"|(?P<before>\d{6,}).{0,180}(?:NOT[_ -]?YET[_ -]?LOCATED|N[AÃ]O\s+LOCALIZAD[OA])",
    re.IGNORECASE | re.DOTALL,
)

LOCAL_CAPABILITY_TERMINAL_RE = re.compile(
    r"(?:sem\s+shell|shell\s+(?:nao|não)\s+esta|no\s+shell|capability\s+gap).{0,500}"
    r"(?:fronteira|terminal|blocker|bloqueio|medicao\s+(?:nao|não)\s+existe)",
    re.IGNORECASE | re.DOTALL,
)
CAPABILITY_HANDOFF_EVIDENCE_RE = re.compile(
    r"(?:CAPABILITY_HANDOFF|HANDOFF_RECEIPT|HANDOFF_EXHAUSTED|"
    r"LOCAL_BLOCKED_IS_NOT_GLOBAL_BLOCKER|CASA\s*->\s*SSH\s*->\s*VPS|"
    r"MCP_CASA|ROTAS_TENTADAS)",
    re.IGNORECASE,
)

# Canonical executable output-guard contract.
RESPONSE_WITHOUT_TRACE = "INVALID"

# Nota tocada: o mesmo fiscal do !RASTRO valida metadados sem reescrever a nota.
# O hash interno é SHA256 do conteúdo UTF-8 salvo, com APENAS o valor da linha
# hash_conteudo vazio. Hash do arquivo completo incluindo seu próprio hash seria
# autorreferente e não teria valor estável.
NOTE_REQUIRED_FIELDS = (
    "data_criacao", "ultima_atualizacao", "ultima_modificacao",
    "ultima_verificacao", "fuso_horario", "hash_conteudo",
    "rastro", "grupo_notas", "relacionado_a", "estado_evidencia",
)
NOTE_VALID_GROUPS = {"GRUPO_01", "GRUPO_02", "GRUPO_03", "GRUPO_04", "GRUPO_05"}
NOTE_VALID_STATES = {"PASS", "FAIL", "UNKNOWN", "BLOCKED"}
NOTE_HASH_RE = re.compile(r"^(?:sha256:)?[0-9a-f]{64}$", re.IGNORECASE)
NOTE_HASH_FIELD_RE = re.compile(r"(?m)^([ \t]*hash_conteudo[ \t]*:[ \t]*)[^\r\n]*", re.IGNORECASE)


def _note_metadata(text: str) -> dict[str, str]:
    # Frontmatter YAML escalar; não busca campos no corpo para impedir falso PASS.
    match = re.match(r"\A(?:\ufeff)?---[ \t]*\r?\n(.*?)\r?\n---[ \t]*(?:\r?\n|\Z)", text, re.DOTALL)
    if not match:
        return {}
    result: dict[str, str] = {}
    for line in match.group(1).splitlines():
        item = re.fullmatch(r"([a-z_]+):[ \t]*(.*)", line)
        if item:
            result[item.group(1)] = item.group(2).strip().strip('"').strip("'")
    return result


def _timezone_timestamp(value: str) -> bool:
    try:
        moment = datetime.fromisoformat(value)
        return moment.tzinfo is not None and moment.utcoffset() is not None
    except (ValueError, TypeError):
        return False


def verify_note_metadata(text: str, note_path: str = "") -> dict[str, Any]:
    """Verificação somente leitura, acionada para notas .md realmente tocadas.

    NÃO infere a data original, NÃO altera ultima_modificacao durante conferência
    e NÃO transforma metadado formatado em prova histórica independente.
    """
    props = _note_metadata(text)
    checks: list[Check] = []
    missing = [field for field in NOTE_REQUIRED_FIELDS if not props.get(field)]
    if missing:
        checks.append(Check("note_required_fields", "FAIL", "missing: " + ",".join(missing)))
    else:
        checks.append(Check("note_required_fields", "PASS", "ten required fields present"))
    if props:
        for name in ("ultima_atualizacao", "ultima_modificacao", "ultima_verificacao"):
            if props.get(name) and not _timezone_timestamp(props[name]):
                checks.append(Check("note_datetime_" + name, "FAIL", "RFC3339 with UTC offset required"))
        creation = props.get("data_criacao", "")
        if creation.upper() in {"UNKNOWN", "DESCONHECIDA", "DESCONHECIDO"}:
            checks.append(Check("note_creation_provenance", "UNKNOWN", "original creation not proven"))
        elif creation and not _timezone_timestamp(creation):
            checks.append(Check("note_datetime_data_criacao", "FAIL", "creation must be offset-aware or UNKNOWN"))
        if props.get("fuso_horario") and not (
            props["fuso_horario"] == "UTC"
            or bool(re.fullmatch(r"(?:[A-Za-z_]+/[A-Za-z_]+(?:/[A-Za-z_]+)?)|[+-]\d{2}:\d{2}", props["fuso_horario"]))
        ):
            checks.append(Check("note_timezone", "FAIL", "IANA timezone, UTC or UTC offset required"))
        if props.get("grupo_notas") and props["grupo_notas"] not in NOTE_VALID_GROUPS:
            checks.append(Check("note_group", "FAIL", "group must be GRUPO_01..GRUPO_05"))
        evidence_state = props.get("estado_evidencia", "")
        if evidence_state and evidence_state not in NOTE_VALID_STATES:
            checks.append(Check("note_evidence_state", "FAIL", "expected PASS|FAIL|UNKNOWN|BLOCKED"))
        elif evidence_state == "UNKNOWN":
            checks.append(Check("note_evidence_state", "UNKNOWN", "note evidence awaits external proof"))
        elif evidence_state == "BLOCKED":
            checks.append(Check("note_evidence_state", "UNKNOWN", "note evidence blocked; cannot promote to PASS"))
        elif evidence_state == "FAIL":
            checks.append(Check("note_evidence_state", "FAIL", "note itself records failed evidence"))
        stated_hash = props.get("hash_conteudo", "")
        if stated_hash:
            if not NOTE_HASH_RE.fullmatch(stated_hash):
                checks.append(Check("note_hash", "FAIL", "sha256:<64 hex> required"))
            else:
                normalized = NOTE_HASH_FIELD_RE.sub(r"\1", text, count=1)
                computed = hashlib.sha256(normalized.encode("utf-8")).hexdigest()
                claimed = stated_hash.split(":")[-1].lower()
                checks.append(Check(
                    "note_hash", "PASS" if claimed == computed else "FAIL",
                    "SHA256 normalized content matches" if claimed == computed else "stored note content hash mismatch",
                    computed,
                ))
    verdict = _aggregate(checks)
    return {
        "schema": "centraldark.rastro-note-metadata.v1",
        "owner": "docs/ARQUITETURA/CENTRALDARK-TRIGGER-FABRIC/RASTRO.md",
        "note_path": note_path,
        "verdict": verdict,
        "checked_at": datetime.now(UTC).isoformat(),
        "checks": [asdict(c) for c in checks],
        "missing_fields": missing,
        "grupo_notas": props.get("grupo_notas") or None,
        "estado_evidencia": props.get("estado_evidencia") or "UNKNOWN",
        "proof_scope": "metadata_format_and_normalized_sha256_only; historic dates need external evidence",
        "modified_note": False,
    }


@dataclass
class Check:
    name: str
    verdict: str
    detail: str
    evidence: Optional[str] = None


@dataclass
class FiscalResult:
    schema: str
    repo: str
    verdict: str
    trace_present: bool
    checks: list[Check]
    extracted: dict[str, Any]

    def as_json(self) -> dict[str, Any]:
        out = asdict(self)
        out["checks"] = [asdict(c) for c in self.checks]
        return out


class BackendUnavailable(RuntimeError):
    pass


class GitHubBackend:
    """Read-only GitHub backend using the authenticated gh CLI."""

    def __init__(self, repo: str, timeout: int = 20):
        self.repo = repo
        self.timeout = timeout

    def _gh(self, endpoint: str) -> Any:
        cmd = ["gh", "api", endpoint]
        try:
            proc = subprocess.run(
                cmd,
                text=True,
                capture_output=True,
                timeout=self.timeout,
                check=False,
            )
        except (OSError, subprocess.TimeoutExpired) as exc:
            raise BackendUnavailable(str(exc)) from exc

        if proc.returncode != 0:
            msg = (proc.stderr or proc.stdout or "").strip()
            # 404 is evidence that an object is absent. Auth/network/rate-limit
            # problems are UNKNOWN rather than FAIL.
            if "HTTP 404" in msg or '"status":"404"' in msg or "Not Found" in msg:
                return None
            raise BackendUnavailable(msg or f"gh api failed rc={proc.returncode}")

        raw = proc.stdout.strip()
        if not raw:
            return None
        try:
            return json.loads(raw)
        except json.JSONDecodeError as exc:
            raise BackendUnavailable(f"invalid GitHub JSON: {exc}") from exc

    def commit(self, sha: str) -> Optional[dict[str, Any]]:
        return self._gh(f"repos/{self.repo}/commits/{sha}")

    def current_main(self) -> Optional[str]:
        obj = self._gh(f"repos/{self.repo}/commits/main")
        if not obj:
            return None
        return str(obj.get("sha") or "")

    def issue_comment(self, comment_id: int) -> Optional[dict[str, Any]]:
        return self._gh(f"repos/{self.repo}/issues/comments/{comment_id}")

    def file_at(self, path: str, ref: str) -> Optional[str]:
        encoded_path = urllib.parse.quote(path.strip().lstrip("/"), safe="/")
        encoded_ref = urllib.parse.quote(ref, safe="")
        obj = self._gh(f"repos/{self.repo}/contents/{encoded_path}?ref={encoded_ref}")
        if not obj:
            return None
        content = obj.get("content")
        if content is None:
            return None
        try:
            return base64.b64decode(content).decode("utf-8", errors="replace")
        except Exception as exc:
            raise BackendUnavailable(f"cannot decode content {path}@{ref}: {exc}") from exc

    def resolve_active_funnel_issue(self) -> Optional[int]:
        matches: list[int] = []
        page = 1
        while True:
            obj = self._gh(
                f"repos/{self.repo}/pulls?state=open&per_page=100&page={page}"
            )
            if obj is None:
                return None
            if not isinstance(obj, list):
                raise BackendUnavailable("invalid open PR payload from GitHub")
            if not obj:
                break
            for item in obj:
                if ACTIVE_FUNNEL_MARKER in str(item.get("body") or ""):
                    try:
                        matches.append(int(item["number"]))
                    except (KeyError, TypeError, ValueError) as exc:
                        raise BackendUnavailable("invalid active funnel PR number") from exc
            if len(obj) < 100:
                break
            page += 1

        unique = sorted(set(matches))
        if len(unique) == 1:
            return unique[0]
        if len(unique) == 0:
            return None
        raise BackendUnavailable(
            "multiple open PRs carry CENTRALDARK_HUD_FUNNEL_CONTINUITY"
        )

    def _issue_has_sha(self, issue: int, needle: str) -> Optional[bool]:
        issue_obj = self._gh(f"repos/{self.repo}/issues/{issue}")
        if issue_obj is None:
            return None
        if needle in str(issue_obj.get("body") or "").lower():
            return True
        try:
            total = int(issue_obj.get("comments") or 0)
        except (TypeError, ValueError):
            raise BackendUnavailable("invalid ledger comment count from GitHub")
        if total == 0:
            return False

        page = max(1, (total + 99) // 100)
        while page >= 1:
            obj = self._gh(
                f"repos/{self.repo}/issues/{issue}/comments?per_page=100&page={page}"
            )
            if obj is None:
                return None
            if any(needle in str(item.get("body") or "").lower() for item in obj):
                return True
            page -= 1
        return False

    def ledger_has_sha(
        self,
        sha: str,
        issue: Optional[int] = None,
        ledger_ref: Optional[str] = None,
    ) -> Optional[bool]:
        needle = sha.lower()

        # Preferred CURRENT route: receipts live in the repository.
        # LEDGER_REF may name an exact repository receipt path; verify it at live main.
        if ledger_ref and _ledger_comment_id(ledger_ref) is None:
            raw_ref = ledger_ref.strip().strip("`'\"")
            if raw_ref.startswith("https://github.com/"):
                blob = BLOB_URL_RE.search(raw_ref)
                if blob and f"{blob.group('owner')}/{blob.group('repo')}".lower() == self.repo.lower():
                    raw_ref = urllib.parse.unquote(blob.group("path"))
            if "/" in raw_ref and not raw_ref.startswith("#"):
                live_main = self.current_main()
                if not live_main:
                    return None
                content = self.file_at(raw_ref, live_main)
                if content is None:
                    return False
                return needle in content.lower()

        # Historical compatibility: exact legacy ledger comments remain valid provenance.
        comment_id = _ledger_comment_id(ledger_ref)
        if comment_id is not None:
            obj = self._gh(f"repos/{self.repo}/issues/comments/{comment_id}")
            if obj is None:
                return False
            return needle in str(obj.get("body") or "").lower()

        explicit_issue = _ledger_issue_number(ledger_ref)
        if explicit_issue is not None:
            return self._issue_has_sha(explicit_issue, needle)

        # CURRENT fallback: resolve the active funnel dynamically by marker.
        # Historical PR numbers are not canonical identity.
        target_issue = issue if issue is not None else self.resolve_active_funnel_issue()
        if target_issue is None:
            return None
        return self._issue_has_sha(target_issue, needle)


class FakeBackend:
    """Small deterministic backend used by unit tests."""

    def __init__(
        self,
        commits: Optional[dict[str, dict[str, str]]] = None,
        main: Optional[str] = None,
        ledger: Optional[set[str]] = None,
        comments: Optional[dict[int, dict[str, Any]]] = None,
        unavailable: bool = False,
    ):
        self.commits = commits or {}
        self.main = main
        self.ledger = {x.lower() for x in (ledger or set())}
        self.comments = comments or {}
        self.unavailable = unavailable

    def _guard(self) -> None:
        if self.unavailable:
            raise BackendUnavailable("simulated GitHub outage")

    def _resolve(self, sha: str) -> Optional[str]:
        sha = sha.lower()
        matches = [full for full in self.commits if full.lower().startswith(sha)]
        return matches[0] if len(matches) == 1 else None

    def commit(self, sha: str) -> Optional[dict[str, Any]]:
        self._guard()
        full = self._resolve(sha)
        return {"sha": full} if full else None

    def current_main(self) -> Optional[str]:
        self._guard()
        return self.main

    def issue_comment(self, comment_id: int) -> Optional[dict[str, Any]]:
        self._guard()
        return self.comments.get(comment_id)

    def file_at(self, path: str, ref: str) -> Optional[str]:
        self._guard()
        full = self._resolve(ref)
        if not full:
            return None
        return self.commits.get(full, {}).get(path)

    def ledger_has_sha(
        self,
        sha: str,
        issue: Optional[int] = None,
        ledger_ref: Optional[str] = None,
    ) -> Optional[bool]:
        self._guard()
        full = self._resolve(sha) or sha
        return any(full.lower().startswith(x) or x.startswith(full.lower()) for x in self.ledger)


def _ledger_issue_number(ref: Optional[str]) -> Optional[int]:
    if not ref:
        return None
    raw = ref.strip().strip(chr(96)).strip("'\"")
    for pattern in (
        r"github\.com/[^/\s]+/[^/\s]+/(?:pull|issues)/(\d+)",
        r"\bPR\s*#?(\d+)\b",
        r"^#(\d+)$",
    ):
        match = re.search(pattern, raw, re.IGNORECASE)
        if match:
            return int(match.group(1))
    return None

def _ledger_comment_id(ref: Optional[str]) -> Optional[int]:
    if not ref:
        return None
    raw = ref.strip()
    for pattern in (
        r"issuecomment-(\d+)",
        r"/issues/comments/(\d+)",
        r"\bcomment(?:_id)?\s*[:=#-]?\s*(\d{6,})\b",
    ):
        match = re.search(pattern, raw, re.IGNORECASE)
        if match:
            return int(match.group(1))
    if re.fullmatch(r"\d{6,}", raw):
        return int(raw)
    return None


def _first(pattern: re.Pattern[str], text: str) -> Optional[str]:
    match = pattern.search(text)
    if not match:
        return None
    if "value" in match.groupdict():
        return match.group("value").strip().strip("`'\"")
    return match.group(0)


def _repo_from_link(text: str) -> Optional[str]:
    for pattern in (COMMIT_URL_RE, BLOB_URL_RE):
        m = pattern.search(text)
        if m:
            return f"{m.group('owner')}/{m.group('repo')}"
    return None


def extract(text: str, default_repo: str) -> dict[str, Any]:
    sha = _first(SHA_FIELD_RE, text)
    link = _first(LINK_FIELD_RE, text)
    path = _first(PATH_FIELD_RE, text)
    readback = _first(READBACK_FIELD_RE, text)
    memory_location = _first(MEMORY_LOCATION_RE, text)
    ledger_ref = _first(LEDGER_REF_RE, text)
    current_main_claim = _first(CURRENT_MAIN_RE, text)

    commit_url = COMMIT_URL_RE.search(link or text)
    blob_url = BLOB_URL_RE.search(link or text)

    if not sha and commit_url:
        sha = commit_url.group("sha")

    if not path and blob_url:
        path = urllib.parse.unquote(blob_url.group("path"))

    repo = _repo_from_link(link or text) or default_repo

    # A raw SHA without an explicit field is accepted only if it is the sole
    # SHA candidate; multiple unlabeled hashes are ambiguous => insufficient.
    if not sha:
        shas = list(dict.fromkeys(m.group(1) for m in SHA_RE.finditer(text)))
        if len(shas) == 1:
            sha = shas[0]

    return {
        "repo": repo,
        "sha": sha,
        "path": path,
        "link": link,
        "readback": readback,
        "memory_location": memory_location,
        "ledger_ref": ledger_ref,
        "current_main_claim": current_main_claim,
        "write_claim": bool(WRITE_CLAIM_RE.search(text)),
        "memory_claim": bool(MEMORY_CLAIM_RE.search(text)),
        "direct_main_claim": bool(DIRECT_MAIN_RE.search(text) and WRITE_CLAIM_RE.search(text)),
    }


def _aggregate(checks: Iterable[Check]) -> str:
    verdicts = [c.verdict for c in checks]
    if "FAIL" in verdicts:
        return "FAIL"
    if "UNKNOWN" in verdicts:
        return "UNKNOWN"
    return "PASS"


# !MCCC: o mesmo fiscal verifica o recibo no checkpoint existente.
MCCC_FIELDS = (
    "MISSION_ID", "CHECKPOINT_ID", "DELTA_ID", "FINDING_ID", "DATA_ISO",
    "AGENTE", "OWNER", "REPO", "BRANCH", "MAIN_SHA", "HEAD_SHA", "BLOB_SHA",
    "ARQUIVO", "LINHA", "DESCOBERTA", "HIPOTESE", "CAUSA", "BASELINE_T0",
    "MENOR_DELTA", "TESTE", "RESULTADO_T1", "CONTRAPROVA", "EVIDENCIA_SHA256",
    "RECIBO", "STATUS", "DEPENDENCIAS", "ULTIMO_PASS", "NEXT_CURSOR", "FIXED_POINT",
)
MCCC_SCHEMA = "centraldark.rastro-mccc.v1"
MCCC_KEY_RE = re.compile(r"^([A-Z][A-Z0-9_]*):[ \t]*(.*)$")
MCCC_PENDING_RE = re.compile(r"^(?:UNKNOWN|PENDENTE|NAO_APLICAVEL|NÃO_APLICÁVEL)(?:\s*[:;-]\s*\S.*|_[A-Z0-9_]+)$", re.IGNORECASE)
MCCC_GIT_SHA_RE = re.compile(r"[0-9a-f]{40}", re.IGNORECASE)
MCCC_HASH_RE = re.compile(r"(?:sha256:)?[0-9a-f]{64}", re.IGNORECASE)
MCCC_COMMENT_RE = re.compile(r"https://github\.com/([^/\s]+)/([^/\s]+)/(?:pull|issues)/(\d+)#issuecomment-(\d+)(?!\d)", re.IGNORECASE)


def _mccc_blocks(text: str) -> list[tuple[int, list[str], bool]]:
    """Somente blocos YAML de recibos; não interpreta outros metadados da nota."""
    blocks = []
    inside = False
    yaml = False
    body: list[str] = []
    start = 0
    fence = ""
    for lineno, line in enumerate(text.splitlines(), 1):
        if not inside:
            opening = re.fullmatch(r"\s*(\x60{3,}|~{3,})[ \t]*([^\s]*)[ \t]*", line)
            if opening:
                inside = True
                fence = opening[1]
                yaml = opening[2].lower() in {"yaml", "yml"}
                body = []
                start = lineno
        elif re.fullmatch(r"\s*" + re.escape(fence[0]) + "{" + str(len(fence)) + r",}[ \t]*", line):
            if yaml:
                blocks.append((start, body, True))
            inside = False
        elif yaml:
            body.append(line)
    if inside and yaml:
        blocks.append((start, body, False))
    def candidate(lines: list[str]) -> bool:
        keys = {m[1] for line in lines if (m := MCCC_KEY_RE.fullmatch(line))}
        return ("FINDING_ID" in keys or
                ("DELTA_ID" in keys and bool(keys & {"MISSION_ID", "CHECKPOINT_ID"}))
                or len(keys & set(MCCC_FIELDS)) >= 10)
    return [(line, body, closed) for line, body, closed in blocks if candidate(body)]


def _mccc_value(raw: str) -> str:
    # Formato escalar já utilizado pelos checkpoints: texto simples ou string
    # JSON/YAML entre aspas, uma linha por campo. Não executa YAML nem tags.
    raw = raw.strip()
    quoted = raw.startswith(('"', "'"))
    if raw.startswith('"'):
        value = json.loads(raw)
        if not isinstance(value, str):
            raise ValueError("expected string")
        raw = value.strip()
    elif raw.startswith("'"):
        if not re.fullmatch(r"'(?:[^']|'')*'", raw):
            raise ValueError("invalid quoted scalar")
        raw = raw[1:-1].replace("''", "'").strip()
    if raw.lower() in {"", "null", "~"} or (not quoted and raw.startswith(("#", "|", ">", "!", "&", "*", "{", "["))):
        raise ValueError("empty or non-scalar field")
    return raw


def verify_checkpoint_records(text: str, repo: str, backend: Any,
                              expected: Iterable[tuple[str, ...]] = ()) -> dict[str, Any]:
    """Confere estrutura e proveniência; não promove missão nem altera checkpoint."""
    structure: list[Check] = []
    evidence: list[Check] = []
    records = []
    identities: set[tuple[str, ...]] = set()
    blocks = _mccc_blocks(text)
    if not blocks:
        structure.append(Check("mccc_records_present", "FAIL", "nenhum recibo !MCCC localizado"))
    for line, body, closed in blocks:
        label = f"mccc_l{line}"
        fields: dict[str, str] = {}
        order = []
        errors = []
        for item in body:
            if not item.strip() or item.lstrip().startswith("#"):
                continue
            m = MCCC_KEY_RE.fullmatch(item)
            if not m:
                errors.append("linha não escalar")
                continue
            key, value = m.groups()
            order.append(key)
            if key in fields:
                errors.append("duplicado: " + key)
            try:
                fields[key] = _mccc_value(value)
            except (ValueError, TypeError):
                errors.append("valor vazio/inválido: " + key)
        missing = [k for k in MCCC_FIELDS if k not in fields]
        extra = [k for k in order if k not in MCCC_FIELDS]
        if missing:
            errors.append("ausentes: " + ",".join(missing))
        if extra:
            errors.append("extras: " + ",".join(extra))
        if tuple(order) != MCCC_FIELDS:
            errors.append("ordem/quantidade diferente do contrato 29")
        if not closed:
            errors.append("bloco YAML sem fechamento")
        if not errors:
            if not _timezone_timestamp(fields["DATA_ISO"]):
                errors.append("DATA_ISO sem fuso ou inválida")
            if fields["REPO"].lower() != repo.lower():
                errors.append("REPO diferente do owner consultado")
            for key, value in fields.items():
                if key not in {"STATUS", "FIXED_POINT"} and value.upper() in {"UNKNOWN", "PENDENTE", "NAO_APLICAVEL", "NÃO_APLICÁVEL"}:
                    errors.append(key + " exige motivo da pendência/não aplicação")
            for key in ("MAIN_SHA", "HEAD_SHA", "BLOB_SHA", "EVIDENCIA_SHA256"):
                pattern = MCCC_HASH_RE if key == "EVIDENCIA_SHA256" else MCCC_GIT_SHA_RE
                if not (pattern.fullmatch(fields[key]) or MCCC_PENDING_RE.fullmatch(fields[key])):
                    errors.append(key + " inválido; exigir hash integral ou pendência justificada")
            for key in MCCC_FIELDS[:4]:
                if not re.fullmatch(r"[A-Za-z0-9_.:-]{1,160}", fields[key]):
                    errors.append(key + " inválido")
            identity = tuple(fields[k] for k in MCCC_FIELDS[:4])
            if identity in identities:
                errors.append("identidade de achado duplicada")
            identities.add(identity)
            if not (re.search(r"https://github\.com/" + re.escape(repo) + r"/(?:commit|blob|pull|issues)/", fields["RECIBO"], re.IGNORECASE)
                    or MCCC_PENDING_RE.fullmatch(fields["RECIBO"])):
                errors.append("RECIBO sem link direto do repositório ou pendência justificada")
        structure.append(Check(label + "_structure", "FAIL" if errors else "PASS",
                               "; ".join(errors) if errors else "29/29 campos na ordem exata"))
        records.append({"line": line, "fields": len(set(fields) & set(MCCC_FIELDS)),
                        "structure": "FAIL" if errors else "PASS"})
        if errors:
            continue
        def add(name: str, verdict: str, detail: str) -> None:
            evidence.append(Check(label + "_" + name, verdict, detail))
        # Uma fonte relida não transforma TESTE/CONTRAPROVA explicitamente
        # desconhecidos em prova. STATUS/FIXED_POINT continuam fora do veredito.
        for key in ("TESTE", "RESULTADO_T1", "CONTRAPROVA", "ULTIMO_PASS", "CAUSA", "BASELINE_T0"):
            if MCCC_PENDING_RE.fullmatch(fields[key]):
                add("unresolved_" + key.lower(), "UNKNOWN", key + " registra ausência de prova aplicável")
        resolved = {}
        for key in ("MAIN_SHA", "HEAD_SHA"):
            value = fields[key]
            if not MCCC_GIT_SHA_RE.fullmatch(value):
                add(key.lower(), "UNKNOWN", "commit pendente ou não aplicável")
                continue
            try:
                obj = backend.commit(value)
                matched = isinstance(obj, dict) and str(obj.get("sha", "")).lower() == value.lower()
                add(key.lower(), "PASS" if matched else "FAIL", "commit histórico relido" if matched else "commit declarado não encontrado")
                resolved[key] = matched
            except BackendUnavailable:
                add(key.lower(), "UNKNOWN", "GitHub indisponível")
        source = None
        path = fields["ARQUIVO"]
        head = fields["HEAD_SHA"]
        # A lista de arquivos de um delta não é um caminho único verificável.
        single = bool(re.fullmatch(r"[A-Za-z0-9_./ -]+", path) and not path.startswith("/")
                      and all(p not in {"", ".", ".."} for p in path.split("/")))
        if MCCC_GIT_SHA_RE.fullmatch(fields["BLOB_SHA"]) and resolved.get("HEAD_SHA") and single:
            try:
                source = backend.file_at(path, head)
                if source is None:
                    add("blob", "FAIL", "arquivo declarado ausente no HEAD")
                elif "\ufffd" in source:
                    add("blob", "UNKNOWN", "bytes originais não comprovados pelo backend textual")
                    source = None
                else:
                    raw = source.encode("utf-8")
                    # Git SHA-1 object identity, not a security-signature algorithm.
                    blob = hashlib.sha1(b"blob " + str(len(raw)).encode() + b"\0" + raw, usedforsecurity=False).hexdigest()
                    add("blob", "PASS" if blob.lower() == fields["BLOB_SHA"].lower() else "FAIL", "blob Git recalculado no HEAD")
            except BackendUnavailable:
                add("blob", "UNKNOWN", "arquivo não relido")
        else:
            add("blob", "UNKNOWN", "blob pendente ou arquivo múltiplo/não resolvido")
        # Um recibo precisa apontar ao HEAD citado; links de referência a outras
        # revisões podem coexistir, mas não provam esta revisão.
        link = fields["RECIBO"]
        linked = False
        for m in COMMIT_URL_RE.finditer(link):
            if f"{m['owner']}/{m['repo']}".lower() == repo.lower() and m["sha"].lower() == head.lower() and resolved.get("HEAD_SHA"):
                linked = True
        for m in BLOB_URL_RE.finditer(link):
            if (f"{m['owner']}/{m['repo']}".lower() == repo.lower() and m["ref"].lower() == head.lower()
                    and urllib.parse.unquote(m["path"]) == path and source is not None):
                linked = True
        for m in MCCC_COMMENT_RE.finditer(link):
            if f"{m[1]}/{m[2]}".lower() != repo.lower():
                continue
            try:
                obj = backend.issue_comment(int(m[4]))
                if obj is None:
                    add("receipt_comment", "FAIL", "comentário citado ausente")
                    continue
                issue = f"https://api.github.com/repos/{repo}/issues/{m[3]}"
                if str(obj.get("issue_url", "")).lower() != issue.lower():
                    add("receipt_comment", "FAIL", "comentário pertence a outro fio")
                elif MCCC_GIT_SHA_RE.fullmatch(head) and head.lower() in str(obj.get("body", "")).lower():
                    linked = True
            except BackendUnavailable:
                add("receipt_comment", "UNKNOWN", "comentário não relido")
        add("receipt", "PASS" if linked else "UNKNOWN", "referência do HEAD relida" if linked else "vínculo do recibo ao HEAD não comprovado")
        claimed = fields["EVIDENCIA_SHA256"]
        if (source is not None and MCCC_HASH_RE.fullmatch(claimed)
                and hashlib.sha256(source.encode("utf-8")).hexdigest() == claimed.split(":")[-1].lower()):
            add("evidence_sha256", "PASS", "SHA-256 coincide com arquivo relido; efeito no runtime não avaliado")
        else:
            add("evidence_sha256", "UNKNOWN", "artefato do hash não comprovado pelo arquivo citado; não inferir execução")
    for identity in expected:
        if tuple(identity) not in identities:
            structure.append(Check("mccc_expected_record", "FAIL", "recibo exigido do delta/achado ausente"))
    structure_verdict = _aggregate(structure)
    evidence_verdict = _aggregate(evidence) if evidence else "UNKNOWN"
    verdict = "FAIL" if "FAIL" in (structure_verdict, evidence_verdict) else "UNKNOWN" if "UNKNOWN" in (structure_verdict, evidence_verdict) else "PASS"
    return {"schema": MCCC_SCHEMA, "repo": repo, "verdict": verdict,
            "structure_verdict": structure_verdict, "evidence_verdict": evidence_verdict,
            "records": records, "checks": [asdict(c) for c in structure + evidence],
            "modified_checkpoint": False, "mission_fixed_point": "NOT_EVALUATED"}


def verify_commit_message(message: str, checkpoint: str, repo: str, backend: Any,
                          expected: Iterable[tuple[str, ...]] = ()) -> dict[str, Any]:
    """Mesmo contrato de 29 campos no commit e no checkpoint; sem auto-hash."""
    result = verify_checkpoint_records(message, repo, backend, expected)
    checks = []
    markers = [i for i, line in enumerate(message.splitlines(), 1)
               if line.strip() == "#OBSERVACOES#"]
    blocks = _mccc_blocks(message)
    saved = _mccc_blocks(checkpoint)
    valid_marker = len(markers) == 1 and bool(blocks) and all(
        line > markers[0] for line, _, _ in blocks)
    checks.append(Check("mccc_commit_observacoes", "PASS" if valid_marker else "FAIL",
                        "blocos após #OBSERVACOES#"
                        if valid_marker else "marcador único e recibos após o marcador exigidos"))
    for line, body, closed in blocks:
        # Comparação literal do bloco, não apenas dos IDs. O mesmo recibo deve
        # existir exatamente uma vez no checkpoint do próprio commit.
        def identity(lines: list[str]) -> tuple[str, ...]:
            values = {}
            for item in lines:
                m = MCCC_KEY_RE.fullmatch(item)
                if m and m[1] in MCCC_FIELDS[:4]:
                    try:
                        values[m[1]] = _mccc_value(m[2])
                    except (ValueError, TypeError):
                        return ()
            return tuple(values[k] for k in MCCC_FIELDS[:4]) if all(k in values for k in MCCC_FIELDS[:4]) else ()
        target = identity(body)
        matches = sum(1 for _, other, other_closed in saved
                      if closed and other_closed and body == other)
        same_id = sum(1 for _, other, _ in saved if target and identity(other) == target)
        good = matches == same_id == 1
        checks.append(Check(f"mccc_commit_l{line}_checkpoint_match",
                            "PASS" if good else "FAIL",
                            "recibo idêntico e identidade única no checkpoint" if good
                            else f"recibo idêntico esperado uma vez, encontrado {matches}; identidade {same_id} vez(es)"))
    consistency = _aggregate(checks)
    result["commit_checkpoint_verdict"] = consistency
    result["checks"].extend(asdict(c) for c in checks)
    if consistency == "FAIL":
        result["verdict"] = "FAIL"
    return result


def verify_published_commit(sha: str, checkpoint_path: str, repo: str, backend: Any,
                            expected: Iterable[tuple[str, ...]] = ()) -> dict[str, Any]:
    """Lê mensagem e checkpoint no mesmo SHA imutável; nunca usa HEAD móvel."""
    def unresolved(verdict: str, reason: str) -> dict[str, Any]:
        return {"schema": MCCC_SCHEMA, "verdict": verdict,
                "commit_sha": sha, "checkpoint_path": checkpoint_path,
                "reason": reason, "mission_fixed_point": "NOT_EVALUATED"}
    if not MCCC_GIT_SHA_RE.fullmatch(sha):
        return unresolved("FAIL", "COMMIT_SHA_INTEGRAL_EXIGIDO")
    if (not checkpoint_path or checkpoint_path.startswith("/") or "\\" in checkpoint_path
            or any(p in {"", ".", ".."} for p in checkpoint_path.split("/"))):
        return unresolved("FAIL", "CAMINHO_CHECKPOINT_RELATIVO_EXIGIDO")
    try:
        commit = backend.commit(sha)
        if not commit or str(commit.get("sha", "")).lower() != sha.lower():
            return unresolved("FAIL", "COMMIT_NAO_ENCONTRADO")
        message = (commit.get("commit") or {}).get("message")
        if not isinstance(message, str):
            return unresolved("UNKNOWN", "MENSAGEM_NAO_RELIDA")
        checkpoint = backend.file_at(checkpoint_path, sha)
        if checkpoint is None:
            return unresolved("FAIL", "CHECKPOINT_AUSENTE_NO_COMMIT")
        if "\ufffd" in checkpoint or "\ufffd" in message:
            return unresolved("UNKNOWN", "UTF8_NAO_COMPROVADO")
    except BackendUnavailable:
        return unresolved("UNKNOWN", "GITHUB_INDISPONIVEL")
    result = verify_commit_message(message, checkpoint, repo, backend, expected)
    result.update(commit_sha=sha, checkpoint_path=checkpoint_path)
    return result


def verify_text(text: str, repo: str, backend: Any) -> FiscalResult:
    data = extract(text, repo)
    checks: list[Check] = []

    trace_present = bool(data["sha"] or data["path"] or data["link"] or data["readback"])

    if data["write_claim"] and not trace_present:
        checks.append(Check("write_claim_has_trace", "FAIL", f"RESPONSE_WITHOUT_TRACE={RESPONSE_WITHOUT_TRACE}: write claim without SHA/path/link/readback"))
    elif data["write_claim"]:
        checks.append(Check("write_claim_has_trace", "PASS", "write claim contains trace material"))

    if data["memory_claim"]:
        if data["memory_location"]:
            checks.append(Check("memory_location", "PASS", "memory storage location named", data["memory_location"]))
        else:
            checks.append(Check("memory_location", "FAIL", "memory claim without MEMORY_LOCATION"))

    # CURRENT_MAIN is independently verifiable even when no write claim exists.
    if data["current_main_claim"]:
        try:
            remote_main = backend.current_main()
        except BackendUnavailable as exc:
            checks.append(Check("current_main", "UNKNOWN", str(exc)))
        else:
            if not remote_main:
                checks.append(Check("current_main", "UNKNOWN", "GitHub did not return main HEAD"))
            elif remote_main.lower().startswith(data["current_main_claim"].lower()):
                checks.append(Check("current_main", "PASS", "CURRENT_MAIN matches GitHub", remote_main))
            else:
                checks.append(Check("current_main", "FAIL", "CURRENT_MAIN is stale or false", remote_main))


    if MEASURABLE_CURRENT_UNKNOWN_RE.search(text):
        try:
            remote_main = backend.current_main()
        except BackendUnavailable as exc:
            checks.append(Check("measurable_current_declared_unknown", "UNKNOWN", str(exc)))
        else:
            if remote_main:
                checks.append(Check(
                    "measurable_current_declared_unknown",
                    "FAIL",
                    "CURRENT was declared unmeasured/UNKNOWN although live GitHub main was measurable",
                    remote_main,
                ))
            else:
                checks.append(Check("measurable_current_declared_unknown", "UNKNOWN", "GitHub returned no live main SHA"))

    if LEDGER_CURRENT_CONTEXT_RE.search(text) and not data["current_main_claim"]:
        try:
            remote_main = backend.current_main()
        except BackendUnavailable as exc:
            checks.append(Check("ledger_current_requires_live_main", "UNKNOWN", str(exc)))
        else:
            if remote_main:
                checks.append(Check(
                    "ledger_current_requires_live_main",
                    "FAIL",
                    "ledger/PR body was interpreted as CURRENT without explicit live CURRENT_MAIN measurement",
                    remote_main,
                ))
            else:
                checks.append(Check("ledger_current_requires_live_main", "UNKNOWN", "cannot bind ledger CURRENT interpretation without live main"))

    comment_match = NOT_LOCATED_COMMENT_RE.search(text)
    if comment_match:
        comment_id = int(comment_match.group("after") or comment_match.group("before"))
        try:
            comment_obj = backend.issue_comment(comment_id)
        except BackendUnavailable as exc:
            checks.append(Check("exact_comment_lookup", "UNKNOWN", str(exc), str(comment_id)))
        else:
            if comment_obj is not None:
                checks.append(Check(
                    "exact_comment_lookup",
                    "FAIL",
                    "exact comment was declared NOT_YET_LOCATED although direct GitHub lookup resolves it",
                    str(comment_id),
                ))
            else:
                checks.append(Check("exact_comment_lookup", "PASS", "direct GitHub lookup confirms exact comment is absent", str(comment_id)))

    if LOCAL_CAPABILITY_TERMINAL_RE.search(text):
        if CAPABILITY_HANDOFF_EVIDENCE_RE.search(text):
            checks.append(Check(
                "local_blocker_requires_cross_surface_handoff",
                "PASS",
                "local capability blocker carries alternate-route/handoff evidence",
            ))
        else:
            checks.append(Check(
                "local_blocker_requires_cross_surface_handoff",
                "FAIL",
                "local capability gap was treated as terminal/human frontier without cross-surface handoff evidence",
            ))

    sha = data["sha"]
    commit_obj: Optional[dict[str, Any]] = None
    if sha:
        try:
            commit_obj = backend.commit(sha)
        except BackendUnavailable as exc:
            checks.append(Check("commit_exists", "UNKNOWN", str(exc)))
        else:
            if commit_obj:
                full_sha = str(commit_obj.get("sha") or sha)
                checks.append(Check("commit_exists", "PASS", "commit exists on GitHub", full_sha))
            else:
                checks.append(Check("commit_exists", "FAIL", "commit does not exist on GitHub", sha))

    if data["link"]:
        m = COMMIT_URL_RE.search(data["link"])
        b = BLOB_URL_RE.search(data["link"])
        if m:
            link_repo = f"{m.group('owner')}/{m.group('repo')}"
            same_repo = link_repo.lower() == repo.lower()
            same_sha = bool(sha and (m.group("sha").lower().startswith(sha.lower()) or sha.lower().startswith(m.group("sha").lower())))
            if same_repo and same_sha:
                checks.append(Check("link_matches", "PASS", "commit link matches repo and SHA"))
            else:
                checks.append(Check("link_matches", "FAIL", f"link mismatch repo={link_repo} sha={m.group('sha')}"))
        elif b:
            link_repo = f"{b.group('owner')}/{b.group('repo')}"
            same_repo = link_repo.lower() == repo.lower()
            same_path = bool(data["path"] and urllib.parse.unquote(b.group("path")).rstrip("/") == data["path"].rstrip("/"))
            if same_repo and same_path:
                checks.append(Check("link_matches", "PASS", "blob link matches repo and path"))
            else:
                checks.append(Check("link_matches", "FAIL", "blob link does not match repo/path"))
        else:
            checks.append(Check("link_matches", "FAIL", "LINK is not a supported GitHub commit/blob URL"))

    if data["path"]:
        content: Optional[str] = None
        if not sha:
            checks.append(Check("path_at_commit", "UNKNOWN", "PATH supplied without COMMIT_SHA"))
        elif commit_obj is None and any(c.name == "commit_exists" and c.verdict != "PASS" for c in checks):
            checks.append(Check("path_at_commit", "UNKNOWN", "cannot verify path until commit is proven"))
        else:
            try:
                content = backend.file_at(data["path"], sha)
            except BackendUnavailable as exc:
                checks.append(Check("path_at_commit", "UNKNOWN", str(exc)))
                content = None
            else:
                if content is None:
                    checks.append(Check("path_at_commit", "FAIL", "path does not exist at cited commit", data["path"]))
                else:
                    checks.append(Check("path_at_commit", "PASS", "path exists at cited commit", data["path"]))

            if data["readback"]:
                if content is None:
                    # Path failure/UNKNOWN already carries the causal state.
                    pass
                elif data["readback"] in content:
                    checks.append(Check("readback_supports_claim", "PASS", "READBACK needle found in remote content"))
                else:
                    checks.append(Check("readback_supports_claim", "FAIL", "READBACK needle absent from remote content"))
            elif data["write_claim"]:
                checks.append(Check("readback_supports_claim", "UNKNOWN", "write claim has no explicit READBACK needle"))

    if data["direct_main_claim"]:
        if not sha:
            checks.append(Check("ledger_active", "FAIL", "direct-main write claim without COMMIT_SHA"))
        else:
            try:
                found = backend.ledger_has_sha(sha, None, data.get("ledger_ref"))
            except BackendUnavailable as exc:
                checks.append(Check("ledger_active", "UNKNOWN", str(exc)))
            else:
                if found is True:
                    checks.append(Check("ledger_active", "PASS", "commit cited in active ledger/receipt"))
                elif found is False:
                    checks.append(Check("ledger_active", "FAIL", "direct-main commit absent from active ledger/receipt"))
                else:
                    checks.append(Check("ledger_active", "UNKNOWN", "ledger could not be verified"))

    # Recibos !MCCC já presentes não escapam do fiscal normal. A entrada
    # explícita --checkpoint-file também detecta ausência total do recibo.
    if _mccc_blocks(text):
        mccc = verify_checkpoint_records(text, repo, backend)
        checks.extend(Check(**c) for c in mccc["checks"])

    # A material trace with no checkable claim is not green.
    if not checks:
        checks.append(Check("trace_contract", "UNKNOWN", "no material write/memory/current-main claim detected"))

    # A write claim cannot PASS without the complete reconstructible quartet.
    if data["write_claim"]:
        missing = [key for key in ("sha", "path", "link", "readback") if not data.get(key)]
        if missing:
            checks.append(Check("complete_trace", "UNKNOWN" if trace_present else "FAIL", "missing: " + ",".join(missing)))
        else:
            checks.append(Check("complete_trace", "PASS", "SHA+PATH+LINK+READBACK present"))

    verdict = _aggregate(checks)
    return FiscalResult(
        schema="centraldark.rastro-fiscal.v1",
        repo=data["repo"],
        verdict=verdict,
        trace_present=trace_present,
        checks=checks,
        extracted=data,
    )




# Jornada: readback only. Nao cria writer, diario ou scheduler.
JOURNEY_SCHEMA = "centraldark.rastro-journey.v1"
DAILY_CHECKLIST_PATH = "CentralDark-Core/docs/BRAIN/00-MAPA-SISTEMA/CHECK-LIST-DIARIO.md"
JOURNEY_STATES = {"PASS", "FAIL", "IN_PROGRESS", "PENDING", "BLOCKED", "UNKNOWN", "FUTURE"}


def verify_journey_receipt(payload: dict[str, Any], repo: str, backend: Any,
                           local_checklist: Optional[bytes] = None) -> dict[str, Any]:
    checks: list[Check] = []

    def add(name: str, ok: Optional[bool], detail: str) -> None:
        checks.append(Check(name, "PASS" if ok is True else "FAIL" if ok is False else "UNKNOWN", detail))

    def result() -> dict[str, Any]:
        return {"schema": JOURNEY_SCHEMA, "repo": repo, "verdict": _aggregate(checks),
                "checks": [asdict(c) for c in checks], "mission_fixed_point": "NOT_EVALUATED",
                "modified_repository": False, "modified_note": False,
                "proof_scope": "journey_structure_and_readback_only"}

    def nonempty(v: Any) -> bool:
        return isinstance(v, str) and bool(v.strip())

    def match(v: Any, pattern: str) -> bool:
        return isinstance(v, str) and bool(re.fullmatch(pattern, v))

    if not isinstance(payload, dict):
        add("journey_structure", False, "receipt must be JSON object")
        return result()
    phases = ("check_in", "journey", "check_out", "next_cursor", "learning", "recipe")
    refs = ("mission_pr", "mission_comment_id", "hud_pr", "hud_comment_id")
    items = payload.get("checklist")
    cp = payload.get("checkpoint")
    cp_ok = isinstance(cp, dict) and isinstance(cp.get("state"), str) and cp["state"] in {
        "WIP_PUBLISHED", "VERIFIED", "NO_CODE_CHANGE", "LOCAL_PENDING", "UNKNOWN"
    } and nonempty(cp.get("reference"))
    if cp_ok and cp["state"] in {"WIP_PUBLISHED", "VERIFIED"}:
        cp_ok = match(cp.get("commit_sha"), r"[0-9a-f]{40}")
    shape = (
        payload.get("schema") == JOURNEY_SCHEMA
        and all(match(payload.get(k), r"[A-Za-z0-9_.:-]{1,120}") for k in ("journey_id", "mission_id"))
        and all(nonempty(payload.get(k)) for k in phases)
        and nonempty(payload.get("observed_at")) and _timezone_timestamp(payload["observed_at"])
        and all(type(payload.get(k)) is int and payload[k] > 0 for k in refs)
        and match(payload.get("main_sha"), r"[0-9a-f]{40}")
        and match(payload.get("checklist_sha256"), r"[0-9a-f]{64}")
        and isinstance(items, list) and bool(items)
        and all(isinstance(i, dict) and isinstance(i.get("state"), str) and i["state"] in JOURNEY_STATES
                and all(nonempty(i.get(k)) for k in ("item", "evidence", "next_cursor")) for i in items)
        and cp_ok
    )
    add("journey_structure", bool(shape), "required phases, checklist, checkpoint, identities and evidence")
    if not shape: return result()
    marker = "<!-- CENTRALDARK_DAILY_JOURNEY:" + payload["journey_id"] + " -->"
    mission = "<!-- CENTRALDARK_HUD_MISSION_ID:" + payload["mission_id"] + " -->"
    links = {k: f"https://github.com/{repo}/pull/{payload[k + '_pr']}#issuecomment-{payload[k + '_comment_id']}" for k in ("mission", "hud")}
    remote = None
    try:
        main = backend.current_main()
        add("journey_current_main", None if not main else main == payload["main_sha"], "live main matches")
        remote = backend.file_at(DAILY_CHECKLIST_PATH, payload["main_sha"])
        if remote is None:
            add("journey_checklist_remote", False, "canonical checklist missing")
        else:
            add("journey_checklist_remote", hashlib.sha256(remote.encode()).hexdigest() == payload["checklist_sha256"], "remote note hash")
            entry = remote.partition(marker)[2].split("<!-- CENTRALDARK_DAILY_JOURNEY:", 1)[0]
            add("journey_checklist_entry", bool(entry) and payload["mission_id"] in entry and all(v in entry for v in links.values()), "same journey and exact comment links")
    except BackendUnavailable:
        add("journey_checklist_remote", None, "main/note unavailable")
    try:
        funnel = backend.resolve_active_funnel_issue()
        add("journey_active_funnel", None if funnel is None else funnel == payload["hud_pr"], "dynamic active funnel")
    except BackendUnavailable:
        add("journey_active_funnel", None, "funnel unavailable or ambiguous")
    for k in ("mission", "hud"):
        try:
            obj = backend.issue_comment(payload[k+"_comment_id"])
            body = str(obj.get("body") or "") if isinstance(obj, dict) else ""
            issue = str(obj.get("issue_url") or "") if isinstance(obj, dict) else ""
            expected = f"https://api.github.com/repos/{repo}/issues/{payload[k+'_pr']}"
            add("journey_"+k+"_comment", issue.lower() == expected.lower() and marker in body and mission in body and payload["next_cursor"] in body, "exact PR/comment, mission, journey and cursor")
        except BackendUnavailable:
            add("journey_"+k+"_comment", None, "comment unavailable")
    if cp["state"] in {"WIP_PUBLISHED", "VERIFIED"}:
        try:
            obj = backend.commit(cp["commit_sha"])
            add("journey_checkpoint_commit", bool(obj and obj.get("sha") == cp["commit_sha"]), "checkpoint object exists; not runtime approval")
        except BackendUnavailable:
            add("journey_checkpoint_commit", None, "checkpoint unavailable")
    elif cp["state"] in {"LOCAL_PENDING", "UNKNOWN"}:
        add("journey_checkpoint_commit", None, "local checkpoint not remotely preserved")
    else:
        add("journey_checkpoint_commit", True, "no code change declared")
    add("journey_obsidian_readback", None if local_checklist is None or remote is None else local_checklist == remote.encode(), "actual local bytes compared to remote note")
    return result()


# Reproduz fatos históricos de escrita e exclusão sem executar novas mutações.
ACTIVE_FUNNEL_MARKER = "CENTRALDARK_HUD_FUNNEL_CONTINUITY"

REPLAY_SCHEMA = "centraldark.rastro-session-replay.v1"


def verify_session_replay(receipt: dict[str, Any], repo: str, backend: Any) -> dict[str, Any]:
    checks: list[Check] = []

    def check(name: str, state: str, detail: str) -> None:
        checks.append(Check(name, state, detail))

    required = ("repo", "path", "main_sha", "create_sha", "update_sha",
                "delete_sha", "created_content", "updated_content")
    missing = [key for key in required if not isinstance(receipt.get(key), str) or not receipt[key]]
    check("schema", "PASS" if receipt.get("schema") == REPLAY_SCHEMA and not missing else "FAIL",
          "schema e campos exigidos" if not missing else "campos ausentes: " + ",".join(missing))
    path = receipt.get("path")
    safe = (isinstance(path, str) and path.startswith("docs/receipts/")
            and "\\" not in path and ".." not in path.split("/"))
    check("recognized_path", "PASS" if safe else "FAIL", "caminho relativo permitido" if safe else "caminho fora da pasta de recibos")
    check("repo", "PASS" if receipt.get("repo") == repo else "FAIL", "escopo do repositório")
    names = ("main", "create", "update", "delete")
    shas = [receipt.get(name + "_sha", "") for name in names]
    valid_sha = all(isinstance(x, str) and re.fullmatch(r"[a-f0-9]{40}", x, re.IGNORECASE) for x in shas)
    distinct = len(set(shas)) == len(names) if valid_sha else False
    check("commit_ids", "PASS" if valid_sha and distinct else "FAIL", "quatro SHA completos e distintos")

    commits: dict[str, dict[str, Any]] = {}
    if not any(c.verdict == "FAIL" for c in checks):
        for name, sha in zip(names, shas):
            try:
                obj = backend.commit(sha)
            except BackendUnavailable:
                check(name + "_commit", "UNKNOWN", "GitHub indisponível")
                continue
            if obj is not None and str(obj.get("sha", "")).lower() == sha.lower():
                commits[name] = obj
                check(name + "_commit", "PASS", "commit encontrado")
            else:
                check(name + "_commit", "FAIL", "commit não encontrado")

        for name, prev in (("create", "main"), ("update", "create"), ("delete", "update")):
            obj = commits.get(name)
            if not obj:
                continue
            parents = obj.get("parents", [])
            if not parents:
                check(name + "_parent", "UNKNOWN", "pais do commit não disponíveis")
            else:
                same = str(parents[0].get("sha", "")).lower() == receipt[prev + "_sha"].lower()
                check(name + "_parent", "PASS" if same else "FAIL", "cadeia de commits")

        for name, expected in (("main", None), ("create", receipt["created_content"]),
                               ("update", receipt["updated_content"]), ("delete", None)):
            if name not in commits:
                continue
            try:
                actual = backend.file_at(path, receipt[name + "_sha"])
            except BackendUnavailable:
                check(name + "_readback", "UNKNOWN", "GitHub indisponível")
                continue
            same = actual == expected
            check(name + "_readback", "PASS" if same else "FAIL",
                  "conteúdo exato" if expected is not None else "ausência comprovada")

        first = commits.get("main", {}).get("commit", {}).get("tree", {}).get("sha")
        last = commits.get("delete", {}).get("commit", {}).get("tree", {}).get("sha")
        if first and last:
            check("tree_restored", "PASS" if first == last else "FAIL", "árvore original recuperada")
        elif "main" in commits and "delete" in commits:
            check("tree_restored", "UNKNOWN", "árvores indisponíveis")

    verdict = _aggregate(checks)
    proof_scope = "HISTORICAL_GITHUB_REPLAY_ONLY"
    untested_frontiers = [
        "CURRENT_WRITE_PERMISSION", "CURRENT_DELETE_BY_CENTRALDARK_MCP",
        "CURRENT_OAUTH_DISCOVERY", "LOCAL_RUNTIME_SYNC",
    ]
    stable_checks = [asdict(c) for c in checks]
    # Hash only deterministic, evidence-derived data. Never hash clock or host.
    canonical = {
        "schema": REPLAY_SCHEMA,
        "repo": repo,
        "path": path,
        "verdict": verdict,
        "checks": stable_checks,
        "proof_scope": proof_scope,
        "untested_frontiers": untested_frontiers,
    }
    canonical_bytes = json.dumps(
        canonical, sort_keys=True, ensure_ascii=True, separators=(",", ":")
    ).encode("utf-8")
    proof_digest = hashlib.sha256(canonical_bytes).hexdigest()
    return {
        "schema": REPLAY_SCHEMA,
        "owner": "docs/ARQUITETURA/CENTRALDARK-TRIGGER-FABRIC/RASTRO.md",
        "repo": repo,
        "path": path,
        "scope": proof_scope,
        "verdict": verdict,
        "checks": stable_checks,
        "current_write": "NOT_TESTED",
        "current_delete_by_centraldark_mcp": "NOT_TESTED",
        "oauth_discovery_current": "NOT_TESTED",
        "local_runtime_sync": "NOT_TESTED",
        "modified_repository": False,
        "mensagem": "Rastro histórico reconstruído." if verdict == "PASS" else "Rastro ainda não comprovado.",
        "REPLAY_RESULT": {"verdict": verdict, "sha256": proof_digest, "checks_total": len(checks)},
        "EXECUTION_METADATA": None,
        "PROOF_SCOPE": proof_scope,
        "UNTESTED_FRONTIERS": untested_frontiers,
    }


def _load_text(args: argparse.Namespace) -> str:
    if args.text is not None:
        return args.text
    if args.file is not None:
        return Path(args.file).read_text(encoding="utf-8")
    return sys.stdin.read()


def main(argv: Optional[list[str]] = None) -> int:
    parser = argparse.ArgumentParser(description="CentralDark 🔏 !RASTRO fiscal")
    parser.add_argument("--repo", default="ServerVpss/CentralDark")
    src = parser.add_mutually_exclusive_group()
    src.add_argument("--text")
    src.add_argument("--file")
    src.add_argument("--journey-receipt", help="Verify mission journey against GitHub and vault")
    src.add_argument("--checkpoint-file", help="Verifica os recibos !MCCC no checkpoint existente")
    src.add_argument("--commit-sha", help="Relê mensagem e checkpoint no mesmo commit publicado")
    parser.add_argument("--checkpoint-path", help="Caminho Git do checkpoint no commit publicado")
    parser.add_argument("--commit-message-file", help="Mensagem candidata a comparar com --checkpoint-file")
    parser.add_argument("--expect-record", nargs=4, action="append", default=[],
                        metavar=("MISSION_ID", "CHECKPOINT_ID", "DELTA_ID", "FINDING_ID"),
                        help="Exige o achado do delta atual; pode repetir")
    parser.add_argument("--checklist-local-file", help="Actual checklist from Obsidian vault")
    parser.add_argument("--note-file", help="Read-only metadata verification for touched Markdown notes")
    parser.add_argument("--pretty", action="store_true")
    parser.add_argument("--replay-receipt", help="Reexecuta recibo histórico sem modificar arquivos")
    parser.add_argument("--replay-digest", action="store_true", help="Exibe veredito e hash canônico para comparar ambientes")
    parser.add_argument("--replay-execution-metadata", action="store_true", help="Inclui horário e sistema fora de REPLAY_RESULT")
    args = parser.parse_args(argv)

    if args.expect_record and not (args.checkpoint_file or args.commit_sha):
        parser.error("--expect-record requires --checkpoint-file or --commit-sha")
    if args.commit_message_file and not args.checkpoint_file:
        parser.error("--commit-message-file requires --checkpoint-file")
    if bool(args.checkpoint_path) != bool(args.commit_sha):
        parser.error("--checkpoint-path and --commit-sha must be used together")
    if args.commit_sha:
        if args.note_file or args.replay_receipt or args.checklist_local_file:
            parser.error("--commit-sha não combina com note/journey/replay")
        result = verify_published_commit(args.commit_sha, args.checkpoint_path, args.repo,
                                         GitHubBackend(args.repo), args.expect_record)
        print(json.dumps(result, ensure_ascii=False, indent=2 if args.pretty else None))
        return {"PASS": 0, "FAIL": 1, "UNKNOWN": 2}[result["verdict"]]
    if args.checkpoint_file:
        if args.note_file or args.replay_receipt or args.checklist_local_file:
            parser.error("--checkpoint-file não combina com note/journey/replay")
        try:
            checkpoint = Path(args.checkpoint_file).read_text(encoding="utf-8")
        except (OSError, UnicodeError):
            print(json.dumps({"schema": MCCC_SCHEMA, "verdict": "UNKNOWN", "reason": "CHECKPOINT_NOT_READABLE"}))
            return 2
        if args.commit_message_file:
            try:
                message = Path(args.commit_message_file).read_text(encoding="utf-8")
            except (OSError, UnicodeError):
                print(json.dumps({"schema": MCCC_SCHEMA, "verdict": "UNKNOWN", "reason": "COMMIT_MESSAGE_NOT_READABLE"}))
                return 2
            result = verify_commit_message(message, checkpoint, args.repo, GitHubBackend(args.repo), args.expect_record)
        else:
            result = verify_checkpoint_records(checkpoint, args.repo, GitHubBackend(args.repo), args.expect_record)
        print(json.dumps(result, ensure_ascii=False, indent=2 if args.pretty else None))
        return {"PASS": 0, "FAIL": 1, "UNKNOWN": 2}[result["verdict"]]

    if args.checklist_local_file and not args.journey_receipt:
        parser.error("--checklist-local-file requires --journey-receipt")
    if args.journey_receipt:
        if args.note_file or args.replay_receipt:
            parser.error("--journey-receipt does not combine with note/replay modes")
        try:
            payload = json.loads(Path(args.journey_receipt).read_text(encoding="utf-8"))
            local = Path(args.checklist_local_file).read_bytes() if args.checklist_local_file else None
        except (OSError, UnicodeError, ValueError):
            print(json.dumps({"schema": JOURNEY_SCHEMA, "verdict": "UNKNOWN", "reason": "JOURNEY_OR_LOCAL_NOTE_NOT_READABLE"}))
            return 2
        result = verify_journey_receipt(payload, args.repo, GitHubBackend(args.repo), local)
        print(json.dumps(result, ensure_ascii=False, indent=2 if args.pretty else None))
        return {"PASS": 0, "FAIL": 1, "UNKNOWN": 2}[result["verdict"]]


    if args.replay_receipt:
        if args.file or args.text or args.note_file:
            parser.error("--replay-receipt não combina com --file, --text ou --note-file")
        root = Path(__file__).resolve().parents[2]
        target = (root / args.replay_receipt).resolve()
        if (not target.is_relative_to(root) or not (root / "AGENTS.md").is_file()
                or not (root / "scripts/centraldark-inventory-reconcile.sh").is_file()):
            print(json.dumps({"verdict": "UNKNOWN", "reason": "ROOT_NOT_RECOGNIZED"}))
            return 2
        try:
            payload = json.loads(target.read_text(encoding="utf-8"))
            if not isinstance(payload, dict):
                raise ValueError("recibo não é objeto JSON")
        except (OSError, ValueError):
            print(json.dumps({"verdict": "UNKNOWN", "reason": "RECEIPT_NOT_READABLE"}))
            return 2
        import platform
        import time
        started = time.monotonic()
        result = verify_session_replay(payload, args.repo, GitHubBackend(args.repo))
        if args.replay_execution_metadata:
            result["EXECUTION_METADATA"] = {
                "checked_at_utc": datetime.now(UTC).isoformat(),
                "elapsed_ms": round((time.monotonic() - started) * 1000, 2),
                "platform": platform.system(),
            }
        if args.replay_digest:
            print(f"REPLAY_VERDICT={result['verdict']} REPLAY_SHA256={result['REPLAY_RESULT']['sha256']}")
        else:
            print(json.dumps(result, ensure_ascii=False, indent=2 if args.pretty else None))
        return {"PASS": 0, "FAIL": 1, "UNKNOWN": 2}[result["verdict"]]

    if args.note_file:
        if args.file or args.text:
            parser.error("--note-file does not combine with --file or --text")
        file_path = Path(args.note_file)
        if file_path.suffix.lower() != ".md":
            parser.error("--note-file expects .md")
        try:
            note_text = file_path.read_bytes().decode("utf-8")  # preserve CRLF for stable normalized hash
        except (OSError, UnicodeError) as exc:
            print(json.dumps({"verdict": "BLOCKED", "reason": str(exc), "modified_note": False}))
            return 2
        result = verify_note_metadata(note_text, str(file_path))
        print(json.dumps(result, ensure_ascii=False, indent=2 if args.pretty else None))
        return {"PASS": 0, "FAIL": 1, "UNKNOWN": 2}[result["verdict"]]

    text = _load_text(args)
    backend = GitHubBackend(args.repo)
    result = verify_text(text, args.repo, backend)
    print(json.dumps(result.as_json(), ensure_ascii=False, indent=2 if args.pretty else None))

    return {"PASS": 0, "FAIL": 1, "UNKNOWN": 2}[result.verdict]


if __name__ == "__main__":
    raise SystemExit(main())
