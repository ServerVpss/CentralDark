#!/usr/bin/env python3
"""
Gate: se docs/ARQUITETURA/CENTRALDARK-TRIGGER-FABRIC/TRIGGERS.yml ganhar
'event:' novo neste diff, docs/CONSCIENCIA/APRENDIZADOS.md tem que mudar
no MESMO diff. Gatilho novo sem aprendizado registrado = FAIL, fail-closed.

Nao decide SE o aprendizado esta certo -- so que ele existe no mesmo commit
que introduziu o gatilho. Julgar o conteudo continua sendo trabalho humano/IA,
nao deste script.
"""
from pathlib import Path
import re, subprocess, sys

ROOT = Path(sys.argv[1] if len(sys.argv) > 1 else '.').resolve()
BASE_REF = sys.argv[2] if len(sys.argv) > 2 else 'HEAD^'

TRIGGERS_PATH = 'docs/ARQUITETURA/CENTRALDARK-TRIGGER-FABRIC/TRIGGERS.yml'
APRENDIZADOS_PATH = 'docs/CONSCIENCIA/APRENDIZADOS.md'
EVENT_RE = re.compile(r'^\s*-?\s*event:\s*(\S+)', re.MULTILINE)


def run(args):
    return subprocess.run(
        args, cwd=ROOT, capture_output=True, text=True, check=False
    )


def events_in(text):
    return set(m.group(1) for m in EVENT_RE.finditer(text))


def git_show(ref, path):
    tree = run(['git', 'ls-tree', '--full-tree', '-z', ref, '--', path])
    if tree.returncode != 0:
        fail_closed(f'nao consegui inspecionar arvore {ref}:{path}')
    if not tree.stdout:
        return None
    r = run(['git', 'show', f'{ref}:{path}'])
    if r.returncode != 0:
        fail_closed(f'blob indisponivel {ref}:{path}')
    return r.stdout


def fail_closed(reason):
    print(f'GATILHO_APRENDIZADO_SYNC=UNKNOWN')
    print(f'REASON={reason}')
    print('UNKNOWN != PASS -- fail-closed')
    sys.exit(1)


prefix = run(['git', 'rev-parse', '--show-prefix'])
if prefix.returncode != 0:
    fail_closed('nao consegui resolver prefixo Git')
git_prefix = prefix.stdout.strip()
triggers_git_path = git_prefix + TRIGGERS_PATH
aprendizados_git_path = git_prefix + APRENDIZADOS_PATH

merge_base = run(['git', 'merge-base', BASE_REF, 'HEAD'])
if merge_base.returncode != 0:
    fail_closed(f'nao consegui resolver merge-base entre {BASE_REF} e HEAD')
base_sha = merge_base.stdout.strip()

changed = run(['git', 'diff', '--name-only', '-z', f'{base_sha}...HEAD', '--'])
if changed.returncode != 0:
    fail_closed('git diff --name-only falhou')
changed_files = {item for item in changed.stdout.split('\0') if item}

current_triggers_file = ROOT / TRIGGERS_PATH
if not current_triggers_file.exists():
    fail_closed(f'{TRIGGERS_PATH} ausente no checkout canonico')

current_text = current_triggers_file.read_text(encoding='utf-8', errors='replace')
current_events = events_in(current_text)

base_text = git_show(base_sha, triggers_git_path)
base_events = events_in(base_text) if base_text is not None else set()

new_events = sorted(current_events - base_events)
aprendizado_touched = aprendizados_git_path in changed_files

result = {
    'base_sha': base_sha,
    'new_events': new_events,
    'aprendizado_touched': aprendizado_touched,
    'changed_files_count': len(changed_files),
}

if not new_events:
    print('GATILHO_APRENDIZADO_SYNC=PASS')
    print('NOTE=nenhum event: novo em TRIGGERS.yml neste diff')
    print(result)
    sys.exit(0)

if aprendizado_touched:
    print('GATILHO_APRENDIZADO_SYNC=PASS')
    print(f'NOTE=gatilho(s) novo(s) {new_events} + APRENDIZADOS.md tocado no mesmo diff')
    print(result)
    sys.exit(0)

print('GATILHO_APRENDIZADO_SYNC=FAIL')
print(f'REASON=gatilho(s) novo(s) em TRIGGERS.yml sem update em {APRENDIZADOS_PATH} no mesmo diff: {new_events}')
print(result)
sys.exit(1)
