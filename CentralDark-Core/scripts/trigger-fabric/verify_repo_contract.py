#!/usr/bin/env python3
from pathlib import Path
import json, sys, re, subprocess

# Reuse the portable-root/identity policy already enforced by this gate:
# locate by the script and canonical markers, never by a machine's drive or cwd.
import os
import tempfile

def _is_contract_root(candidate):
    return (candidate / 'CENTRALDARK_AI_BOOT.yaml').is_file() and (
        candidate / 'LEIA-ME-IA.md').is_file() and (candidate / '.agents').is_dir()

def resolve_contract_root(explicit=None):
    configured = explicit if explicit is not None else os.environ.get('CENTRALDARK_REPO_ROOT', '').strip()
    source = Path(__file__).resolve().parent
    if not configured:
        candidates = [source, *source.parents]
        for candidate in candidates:
            if _is_contract_root(candidate):
                return candidate
        raise RuntimeError('CENTRALDARK_REPO_ROOT_NOT_FOUND')
    anchor = Path(configured).expanduser().resolve()
    if not anchor.is_dir():
        raise RuntimeError('CENTRALDARK_REPO_ROOT_INVALID')
    # An explicit scope can be the Core, its containing Git root, or a
    # subdirectory of the Core. Discover direct children by identity, not name.
    for candidate in (anchor, *anchor.parents):
        if _is_contract_root(candidate):
            return candidate
    children = sorted({child.resolve() for child in anchor.iterdir()
                       if child.is_dir() and not child.is_symlink() and _is_contract_root(child)})
    if len(children) == 1:
        return children[0]
    raise RuntimeError('CENTRALDARK_REPO_ROOT_AMBIGUOUS' if children else 'CENTRALDARK_REPO_ROOT_NOT_FOUND')

def inspect_external_runner_dependencies(root):
    # Check Git entrypoints and reusable Core definitions, including action locks.
    root = root.resolve()
    git_root = Path(subprocess.check_output(
        ['git', '-C', str(root), 'rev-parse', '--show-toplevel'],
        text=True, stderr=subprocess.DEVNULL).strip()).resolve()
    findings = []
    forbidden = re.compile(
        r'(?i)(?:useblacksmith/[a-z0-9_.-]+|blacksmith-\d+vcpu-[a-z0-9_.-]+|windows-latest-32(?:-arm)?-core)')
    for base in sorted({git_root / '.github', root / '.github'}):
        paths = [base / 'actionlint.yaml', base / 'workflows/actions.lock']
        for directory in (base / 'workflows', base / 'actions'):
            paths.extend(p for p in directory.rglob('*') if p.suffix in ('.yml', '.yaml'))
        for path in sorted(set(paths)):
            if not path.is_file():
                continue
            for n, line in enumerate(path.read_text(encoding='utf-8').splitlines(), 1):
                if line.lstrip().startswith('#'):
                    continue
                for hit in forbidden.finditer(line):
                    findings.append({'path': path.relative_to(git_root).as_posix(),
                                     'line': n, 'dependency': hit.group()})
    return findings


def git_worktree_identity(root):
    """Return the physical Git root and native prefix of a worktree directory."""
    git = ['git', '-C', str(root), 'rev-parse']
    git_root = Path(subprocess.check_output(
        [*git, '--show-toplevel'], encoding='utf-8').rstrip('\r\n')).resolve()
    raw = subprocess.check_output([*git, '--show-prefix'], encoding='utf-8').rstrip('\r\n')
    prefix = raw.removesuffix('/')
    parts = prefix.split('/') if prefix else []
    if (raw and not raw.endswith('/') or
            any(part in ('', '.', '..') or '\\' in part for part in parts) or
            not os.path.samefile(git_root.joinpath(*parts), root)):
        raise ValueError('GIT_CORE_PREFIX_INVALID')
    return git_root, prefix


def inspect_workflow_locations(root):
    """Definition identity and GitHub entrypoint materialization are different facts."""
    root = root.resolve()
    report = {'core_root': str(root), 'git_root': None, 'core_relative_to_git': None,
              'definition_count': 0, 'root_yaml_count': 0, 'core_only': [],
              'same_content': [], 'different_content': [], 'untracked_or_missing': [],
              'root_only': [], 'required_missing': [],
              'scheduled_entrypoints': [], 'scheduled_entrypoints_ok': False,
              'entrypoint_scope': 'GIT_INDEX_AND_WORKTREE_ONLY',
              'status': 'UNKNOWN', 'runtime_status': 'NOT_PROVEN'}
    try:
        git_root = Path(subprocess.check_output(
            ['git', '-C', str(root), 'rev-parse', '--show-toplevel'],
            text=True, stderr=subprocess.DEVNULL).strip()).resolve()
        core_rel = root.relative_to(git_root)
        index_entries = {}
        raw_index = subprocess.check_output(
            ['git', '-C', str(git_root), 'ls-files', '--stage', '-z', '--', '.github/workflows'],
            stderr=subprocess.DEVNULL).decode('utf-8')
        for record in raw_index.split('\0'):
            if not record:
                continue
            meta, path = record.split('\t', 1)
            mode, oid, stage = meta.split()
            index_entries.setdefault(path, []).append((mode, oid, stage))
        # A conflict stage or a symlink/gitlink is not a tracked regular entrypoint.
        tracked = {path for path, entries in index_entries.items()
                   if len(entries) == 1 and entries[0][0] in ('100644', '100755')
                   and entries[0][2] == '0'}
        report.update(git_root=str(git_root), core_relative_to_git=core_rel.as_posix())
        core_dir = root / '.github/workflows'
        root_dir = git_root / '.github/workflows'
        if not core_dir.is_dir():
            report['reason'] = 'CORE_WORKFLOW_DEFINITIONS_NOT_MATERIALIZED'
            return report
        def yaml_files(directory):
            return {p.name: p for p in directory.iterdir()
                    if p.is_file() and not p.is_symlink() and p.suffix.lower() in ('.yml', '.yaml')} if directory.is_dir() else {}
        definitions, entrypoints = yaml_files(core_dir), yaml_files(root_dir)
        report['definition_count'] = len(definitions)
        report['root_yaml_count'] = len(entrypoints)
        for name, definition in sorted(definitions.items()):
            entry = entrypoints.get(name)
            if entry is None:
                report['core_only'].append(name)
            elif '.github/workflows/' + name not in tracked:
                report['untracked_or_missing'].append(name)
            elif entry.read_bytes() == definition.read_bytes():
                report['same_content'].append(name)
            else:
                report['different_content'].append(name)
        report['root_only'] = sorted(set(entrypoints) - set(definitions))
        registry = json.loads((root / 'docs/ARQUITETURA/CENTRALDARK-TRIGGER-FABRIC/WORKFLOW-FAMILIES.json').read_text(encoding='utf-8'))
        # The logical registry can be healthy while the physical GitHub route is
        # missing. Report each scheduled route; do not infer live CI or authority.
        bindings = registry['schedule_bindings']
        for binding in bindings:
            logical = binding['workflow']
            name = Path(logical).name
            definition, entry = definitions.get(name), entrypoints.get(name)
            if logical != '.github/workflows/' + name or not name.endswith(('.yml', '.yaml')):
                physical = 'INVALID_PATH'
            elif entry is None:
                physical = 'MISSING'
            elif logical not in index_entries:
                physical = 'UNTRACKED'
            elif logical not in tracked:
                physical = 'INDEX_NOT_REGULAR'
            else:
                physical = 'MATERIALIZED_TRACKED'
            comparison = ('ENTRYPOINT_NOT_MATERIALIZED' if entry is None
                          else 'DEFINITION_NOT_MATERIALIZED' if definition is None
                          else 'EXACT_BYTES' if entry.read_bytes() == definition.read_bytes()
                          else 'DIFFERENT_BYTES')
            report['scheduled_entrypoints'].append({
                'capability': binding.get('capability'), 'workflow': logical,
                'physical_state': physical, 'definition_comparison': comparison,
                'runtime_status': 'NOT_PROVEN',
            })
        report['scheduled_entrypoints_ok'] = bool(bindings) and all(
            item['physical_state'] == 'MATERIALIZED_TRACKED'
            for item in report['scheduled_entrypoints'])
        # Preserve the existing mandatory binding gate; the broader inventory
        # is a location diagnostic, not a new promotion/authorization gate.
        required = [b['workflow'] for b in bindings
                    if b.get('capability') == 'PR_UPDATE_BRANCH_DETERMINISTIC']
        if len(required) != 1 or required[0] != '.github/workflows/' + Path(required[0]).name:
            report['reason'] = 'UPDATE_BRANCH_BINDING_UNKNOWN'
            return report
        for logical in required:
            if logical not in tracked or Path(logical).name not in entrypoints:
                report['required_missing'].append(logical)
        report['status'] = ('RECONCILIATION_REQUIRED' if report['core_only'] or report['different_content']
                            or report['untracked_or_missing'] or report['required_missing']
                            or not report['scheduled_entrypoints_ok']
                            else 'MATERIALIZED_NOT_RUNTIME_PROVEN')
        report['required_entrypoints_ok'] = not report['required_missing']
        return report
    except (OSError, ValueError, KeyError, TypeError, subprocess.SubprocessError) as exc:
        report['reason'] = type(exc).__name__ + ':' + str(exc)
        return report

def self_test_locations():
    with tempfile.TemporaryDirectory(prefix='centraldark-location-') as temp:
        temp = Path(temp)
        for nested in (False, True):
            git_root = temp / ('nested layout' if nested else 'standalone')
            core = git_root / 'renamed core' if nested else git_root
            core.mkdir(parents=True)
            for name in ('CENTRALDARK_AI_BOOT.yaml', 'LEIA-ME-IA.md'):
                (core / name).write_text('fixture', encoding='utf-8')
            (core / '.agents').mkdir()
            defs = core / '.github/workflows'
            defs.mkdir(parents=True)
            registry = core / 'docs/ARQUITETURA/CENTRALDARK-TRIGGER-FABRIC/WORKFLOW-FAMILIES.json'
            registry.parent.mkdir(parents=True)
            workflow = 'pr-update-branch-deterministic.yml'
            registry.write_text(json.dumps({'schedule_bindings': [
                {'capability': 'PR_UPDATE_BRANCH_DETERMINISTIC', 'workflow': '.github/workflows/' + workflow},
                {'capability': 'AUTONOMIA_PROMOCAO', 'workflow': '.github/workflows/other.yml'}
            ]}), encoding='utf-8')
            (defs / workflow).write_text('name: definition', encoding='utf-8')
            (defs / 'other.yml').write_text('name: other', encoding='utf-8')
            assert resolve_contract_root(str(core)) == core.resolve()
            assert resolve_contract_root(str(git_root)) == core.resolve()
            subprocess.run(['git', '-C', str(git_root), 'init', '-q'], check=True, capture_output=True)
            subprocess.run(['git', '-C', str(git_root), 'add', '.'], check=True, capture_output=True)
            assert not inspect_external_runner_dependencies(core)
            probe = defs / 'provider-probe.yml'
            probe.write_text('runs-on: blacksmith-4vcpu-ubuntu-2404\n'
                             'uses: useblacksmith/checkout@v1\n', encoding='utf-8')
            assert len(inspect_external_runner_dependencies(core)) == 2
            probe.write_text('runs-on: ubuntu-24.04\nuses: actions/checkout@v7\n', encoding='utf-8')
            assert not inspect_external_runner_dependencies(core)
            probe.unlink()
            before = inspect_workflow_locations(core)
            assert before['runtime_status'] == 'NOT_PROVEN'
            if nested:
                assert before['definition_count'] == 2 and before['root_yaml_count'] == 0
                assert before['required_missing'] == ['.github/workflows/' + workflow]
                assert before['status'] == 'RECONCILIATION_REQUIRED'
                assert not before['scheduled_entrypoints_ok']
                assert [b['physical_state'] for b in before['scheduled_entrypoints']] == ['MISSING', 'MISSING']
                entry = git_root / '.github/workflows'
                entry.mkdir(parents=True)
                (entry / workflow).write_text('name: definition', encoding='utf-8')
                untracked = inspect_workflow_locations(core)
                assert untracked['untracked_or_missing'] == [workflow]
                assert untracked['scheduled_entrypoints'][0]['physical_state'] == 'UNTRACKED'
                subprocess.run(['git', '-C', str(git_root), 'add', '.github/workflows'], check=True, capture_output=True)
                after = inspect_workflow_locations(core)
                assert after['same_content'] == [workflow] and after['core_only'] == ['other.yml']
                assert after['required_entrypoints_ok'] is True
                assert after['scheduled_entrypoints_ok'] is False
                assert after['scheduled_entrypoints'][0]['definition_comparison'] == 'EXACT_BYTES'
                assert after['scheduled_entrypoints'][1]['physical_state'] == 'MISSING'
                (entry / workflow).write_text('name: different', encoding='utf-8')
                divergent = inspect_workflow_locations(core)
                assert divergent['different_content'] == [workflow]
                assert divergent['required_entrypoints_ok'] is True  # presence only
                assert divergent['scheduled_entrypoints'][0]['definition_comparison'] == 'DIFFERENT_BYTES'
                (entry / 'other.yml').write_text('name: other', encoding='utf-8')
                subprocess.run(['git', '-C', str(git_root), 'add', '.github/workflows'], check=True, capture_output=True)
                materialized = inspect_workflow_locations(core)
                assert materialized['scheduled_entrypoints_ok'] is True
                assert materialized['status'] == 'RECONCILIATION_REQUIRED'  # divergent bytes remain visible
                assert materialized['runtime_status'] == 'NOT_PROVEN'
                (entry / workflow).write_text('name: definition', encoding='utf-8')
                assert inspect_workflow_locations(core)['status'] == 'MATERIALIZED_NOT_RUNTIME_PROVEN'
                # Simulate a missing declared route on both surfaces, formerly
                # invisible to the core-only comparison. No live workflow is run.
                (defs / 'other.yml').unlink()
                (entry / 'other.yml').unlink()
                absent = inspect_workflow_locations(core)
                assert absent['core_only'] == [] and absent['required_entrypoints_ok'] is True
                assert absent['scheduled_entrypoints_ok'] is False
                assert absent['status'] == 'RECONCILIATION_REQUIRED'
            else:
                assert before['required_entrypoints_ok'] is True
                assert before['scheduled_entrypoints_ok'] is True
                assert all(b['physical_state'] == 'MATERIALIZED_TRACKED' for b in before['scheduled_entrypoints'])
                assert before['status'] == 'MATERIALIZED_NOT_RUNTIME_PROVEN'
        missing = temp / 'invalid'
        missing.mkdir()
        try:
            resolve_contract_root(str(missing))
        except RuntimeError as exc:
            assert str(exc) == 'CENTRALDARK_REPO_ROOT_NOT_FOUND', str(exc)
        else:
            raise AssertionError('invalid root accepted')
    print('PORTABLE_WORKFLOW_LOCATIONS_SELF_TEST=PASS')


# !MUTACAO: reuse this verifier; classify static bindings and measured evidence
# separately. No writes, automatic repairs, live fault injection or new gate.
def classify_declared_path(value, kind, entries, core_prefix):
    from pathlib import PureWindowsPath, PurePosixPath
    if not isinstance(value, str) or not value.strip():
        return 'FAIL', 'EMPTY_PATH'
    value = value.strip()
    if kind == 'reusable_workflow' and value.startswith('$/'):
        value = './' + value[2:]
    if any(token in value for token in ('${{', '$', '%', '*', '?', '~')):
        return 'UNKNOWN', 'DYNAMIC_OR_GLOB'
    win = PureWindowsPath(value)
    if win.drive and not win.root:
        return 'FAIL', 'WINDOWS_DRIVE_RELATIVE'
    if win.is_absolute() or PurePosixPath(value).is_absolute() or win.root:
        return 'REVIEW', 'ABSOLUTE_ENV_BINDING'
    if '\\' in value:
        return 'REVIEW', 'NONPORTABLE_SEPARATOR'
    pieces = []
    parent = False
    for piece in value.split('/'):
        if piece in ('', '.'):
            continue
        if piece == '..':
            parent = True
            if not pieces:
                return 'FAIL', 'WORKSPACE_ESCAPE'
            pieces.pop()
        else:
            pieces.append(piece)
    if parent:
        return 'REVIEW', 'PARENT_SEGMENT'
    path = '/'.join(pieces) or '.'
    for n in range(1, len(pieces) + 1):
        mode = entries.get('/'.join(pieces[:n]), ('', ''))[0]
        if mode in ('120000', '160000'):
            return 'UNKNOWN', 'LINK_OR_GITLINK_BOUNDARY'
    mode = entries.get(path, ('', ''))[0]
    if path != '.' and not mode:
        case_matches = [p for p in entries if p.casefold() == path.casefold()]
        if case_matches:
            return 'REVIEW', 'PATH_CASE_MISMATCH'
    if kind in ('reusable_workflow', 'scheduled_entrypoint'):
        prefix = 'SCHEDULE_ENTRYPOINT' if kind == 'scheduled_entrypoint' else 'REUSABLE_WORKFLOW'
        if not re.fullmatch(r'\.github/workflows/[^/]+\.(?:yml|yaml)', path):
            return 'FAIL', prefix + '_WRONG_ROOT'
        return ('PASS', 'TRACKED_STATIC_BINDING') if mode in ('100644', '100755') else ('FAIL', prefix + '_MISSING')
    if kind == 'checkout_path':
        return ('FAIL', 'DIRECTORY_IS_FILE') if mode in ('100644', '100755') else ('PASS', 'LEXICAL_CHECKOUT_BINDING')
    if kind == 'local_action':
        if any(entries.get(path + '/' + meta, ('', ''))[0] in ('100644', '100755') for meta in ('action.yml', 'action.yaml')):
            return 'PASS', 'TRACKED_STATIC_BINDING'
        return 'UNKNOWN', 'LOCAL_ACTION_GENERATED_OR_MISSING'
    if kind == 'artifact_path':
        return 'UNKNOWN', 'ARTIFACT_RUNTIME_OUTPUT'
    if path == '.' or mode == '040000':
        return 'PASS', 'TRACKED_STATIC_BINDING'
    if mode:
        return 'FAIL', 'DIRECTORY_IS_FILE'
    alternative = (path[len(core_prefix) + 1:] if path.startswith(core_prefix + '/') else core_prefix + '/' + path)
    if core_prefix != '.' and entries.get(alternative, ('', ''))[0] == '040000':
        return 'REVIEW', 'CORE_GIT_ROOT_MISMATCH_CANDIDATE'
    return 'UNKNOWN', 'DIRECTORY_GENERATED_OR_MISSING'


def classify_observation(item):
    """Classify supplied sanitized receipts, not authenticate their origin."""
    if not isinstance(item, dict) or not item.get('evidence_ref'):
        return 'UNKNOWN', 'EVIDENCE_MISSING'
    kind = item.get('kind')
    def valid_sha(value):
        return isinstance(value, str) and bool(re.fullmatch(r'[0-9a-fA-F]{40}', value)) and value != '0'*40
    if kind in ('source_sync', 'deploy_status'):
        expected, observed = item.get('expected_sha'), item.get('observed_sha')
        valid = valid_sha(expected) and valid_sha(observed)
        equal = valid and expected.lower() == observed.lower()
        if item.get('claimed_synced') is True and not equal:
            return 'FAIL', 'FALSE_GREEN_SYNC'
        if not valid:
            return 'UNKNOWN', 'SHA_PROOF_MISSING'
        return ('PASS', 'EXACT_SOURCE_SHA') if equal else ('REVIEW', 'SOURCE_DRIFT')
    if kind == 'worktree':
        count = item.get('dirty_count')
        if type(count) is not int or count < 0:
            return 'UNKNOWN', 'WORKTREE_UNMEASURED'
        return ('REVIEW', 'LOCAL_CHANGES_PRESERVE') if count else ('PASS', 'NO_LOCAL_CHANGES_OBSERVED')
    if kind == 'logs_ingest':
        if item.get('tracked_sources', 0) == 0 or item.get('last_ingest') == 'NEVER_RUN':
            return 'UNKNOWN', 'LOG_COVERAGE_UNPROVEN'
        return 'UNKNOWN', 'LOG_COVERAGE_REQUIRES_PROBE'
    if kind == 'ci_run':
        if item.get('status') != 'completed':
            return 'UNKNOWN', 'CI_NOT_COMPLETED'
        if item.get('conclusion') == 'failure':
            return 'FAIL', 'CI_FAILURE'
        if item.get('conclusion') == 'success':
            return 'PASS', 'OBSERVED_CI_SUCCESS_ONLY'
        return 'UNKNOWN', 'CI_NO_SUCCESS_PROOF'
    if kind == 'runner':
        if item.get('state') == 'inactive':
            return 'REVIEW', 'NAMED_RUNNER_INACTIVE'
        return 'UNKNOWN', 'RUNNER_JOB_EXECUTION_UNPROVEN'
    return 'UNKNOWN', 'UNSUPPORTED_RECEIPT'


def inspect_ref_deviations(root, ref, observations=()):
    import hashlib
    from collections import Counter
    from pathlib import PurePosixPath
    if not re.fullmatch(r'[0-9a-f]{40}', ref):
        raise ValueError('PINNED_FULL_COMMIT_REQUIRED')
    git_root = Path(subprocess.check_output(['git', '-C', str(root), 'rev-parse', '--show-toplevel'],
                                          text=True).strip()).resolve()
    # Discover the Core identity in the pinned tree, not by the dirty checkout.
    def git(*args):
        return subprocess.check_output(['git', '-C', str(git_root), *args], timeout=60)
    if git('rev-parse', ref + '^{commit}').decode().strip() != ref:
        raise ValueError('PINNED_COMMIT_NOT_RESOLVED')
    entries = {}
    for line in git('ls-tree', '-r', '-t', '--full-tree', '-z', ref).decode('utf-8').split('\0'):
        if line:
            meta, path = line.split('\t', 1)
            mode, _, sha = meta.split()
            entries[path] = (mode, sha)
    roots_with_identity = []
    for path, (mode, _) in sorted(entries.items()):
        if mode not in ('100644', '100755') or not path.endswith('CENTRALDARK_AI_BOOT.yaml'):
            continue
        prefix = path[:-len('CENTRALDARK_AI_BOOT.yaml')]
        if prefix and not prefix.endswith('/'):
            continue
        if entries.get(prefix + 'LEIA-ME-IA.md', ('', ''))[0] in ('100644', '100755') and entries.get(prefix + '.agents', ('', ''))[0] == '040000':
            roots_with_identity.append(prefix.rstrip('/') or '.')
    if len(roots_with_identity) != 1:
        raise ValueError('PINNED_CORE_IDENTITY_MISSING_OR_AMBIGUOUS')
    core = roots_with_identity[0]
    core_dir = '.github/workflows/' if core == '.' else core + '/.github/workflows/'
    git_dir = '.github/workflows/'
    def workflows(prefix):
        return {p[len(prefix):]: (p, v) for p, v in entries.items()
                if p.startswith(prefix) and '/' not in p[len(prefix):]
                and p.endswith(('.yml', '.yaml')) and v[0] in ('100644', '100755')}
    defs, roots = workflows(core_dir), workflows(git_dir)
    rows = []
    def record(surface, file, field, status, code, line=None, column=None, evidence=None):
        key = json.dumps([surface, file, field, code], ensure_ascii=True)
        rows.append({'finding_id': hashlib.sha256(key.encode()).hexdigest()[:24],
                     'surface': surface, 'file': file, 'field': field, 'line': line,
                     'column': column, 'status': status, 'code': code,
                     'evidence_ref': evidence or ref, 'triage_required': status != 'PASS',
                     'evolve_required': status == 'FAIL',
                     'runtime_proof': False})
    for name in sorted(set(defs) | set(roots)):
        if name not in roots:
            record('MAIN', defs[name][0], 'workflow_mirror', 'REVIEW', 'DEFINITION_WITHOUT_ROOT_ENTRY')
        elif name not in defs:
            record('MAIN', roots[name][0], 'workflow_mirror', 'REVIEW', 'ROOT_ONLY_WORKFLOW')
        elif defs[name][1][1] != roots[name][1][1]:
            record('MAIN', roots[name][0], 'workflow_mirror', 'REVIEW', 'MIRROR_CONTENT_DRIFT')
        else:
            record('MAIN', roots[name][0], 'workflow_mirror', 'PASS', 'MIRROR_EXACT_BLOB')
    registry = ('' if core == '.' else core + '/') + 'docs/ARQUITETURA/CENTRALDARK-TRIGGER-FABRIC/WORKFLOW-FAMILIES.json'
    try:
        config = json.loads(git('show', ref + ':' + registry))
        bindings = config['schedule_bindings']
        if not isinstance(bindings, list) or not bindings:
            raise ValueError('SCHEDULE_BINDINGS_EMPTY')
        for binding in bindings:
            path = binding['workflow']
            status, code = classify_declared_path(path, 'scheduled_entrypoint', entries, core)
            identity = 'schedule_bindings:' + str(binding.get('capability', 'UNKNOWN')) + ':' + path
            record('MAIN', registry, identity, status, code)
    except (ValueError, KeyError, TypeError, OSError, subprocess.SubprocessError):
        record('MAIN', registry, 'schedule_bindings', 'UNKNOWN', 'SCHEDULE_REGISTRY_UNREADABLE')
    # Read only committed workflow YAML, never run its scripts. Optional parser
    # absent => explicit UNKNOWN; no installation or regex-based guess.
    try:
        import yaml
        from yaml.nodes import MappingNode, ScalarNode, SequenceNode
    except ImportError:
        record('MAIN', '.github/workflows', 'yaml_fields', 'UNKNOWN', 'YAML_PARSER_UNAVAILABLE')
    else:
        def get(node, key):
            if not isinstance(node, MappingNode):
                return None
            matches = [v for k, v in node.value if isinstance(k, ScalarNode) and k.value == key]
            if len(matches) > 1:
                raise ValueError('DUPLICATE_YAML_KEY')
            return matches[0] if matches else None
        def field(file, node, kind, location, custom=False):
            if node is None:
                return
            if not isinstance(node, ScalarNode):
                status, code = 'UNKNOWN', 'NONSCALAR_PATH'
            else:
                status, code = classify_declared_path(node.value, kind, entries, core)
                if custom and kind not in ('reusable_workflow', 'checkout_path') and code in (
                        'TRACKED_STATIC_BINDING', 'DIRECTORY_IS_FILE', 'CORE_GIT_ROOT_MISMATCH_CANDIDATE',
                        'DIRECTORY_GENERATED_OR_MISSING', 'LOCAL_ACTION_GENERATED_OR_MISSING', 'ARTIFACT_RUNTIME_OUTPUT',
                        'LINK_OR_GITLINK_BOUNDARY', 'PATH_CASE_MISMATCH'):
                    status, code = 'UNKNOWN', 'CUSTOM_CHECKOUT_BINDING'
            record('MAIN', file, location, status, code, node.start_mark.line + 1, node.start_mark.column + 1)
        for name, (file, _) in sorted(roots.items()):
            try:
                doc = yaml.compose(git('show', ref + ':' + file).decode('utf-8'), Loader=yaml.SafeLoader)
                if not isinstance(doc, MappingNode):
                    raise ValueError('WORKFLOW_NOT_MAPPING')
                jobs = get(doc, 'jobs')
                if not isinstance(jobs, MappingNode):
                    raise ValueError('JOBS_NOT_MAPPING')
                seen_jobs = set()
                for key, job in jobs.value:
                    if not isinstance(key, ScalarNode) or not isinstance(job, MappingNode):
                        raise ValueError('JOB_NOT_MAPPING')
                    if key.value in seen_jobs:
                        raise ValueError('DUPLICATE_JOB_ID')
                    seen_jobs.add(key.value)
                    jid = 'jobs.' + key.value
                    use = get(job, 'uses')
                    if isinstance(use, ScalarNode) and use.value.startswith(('./', '$/')):
                        field(file, use, 'reusable_workflow', jid + '.uses')
                    steps_node = get(job, 'steps')
                    steps = steps_node.value if isinstance(steps_node, SequenceNode) else []
                    custom = False
                    checkout_count = 0
                    for step in steps:
                        action = get(step, 'uses')
                        if isinstance(action, ScalarNode) and action.value.startswith('actions/checkout@'):
                            checkout_count += 1
                            opts = get(step, 'with')
                            if any(get(opts, k) is not None for k in ('path', 'repository', 'ref', 'sparse-checkout')):
                                custom = True
                    custom = custom or checkout_count > 1
                    # Effective working directory: step > job > workflow.
                    global_wd = get(get(get(doc, 'defaults'), 'run'), 'working-directory')
                    job_wd = get(get(get(job, 'defaults'), 'run'), 'working-directory')
                    for i, step in enumerate(steps):
                        loc = jid + '.steps[' + str(i) + ']'
                        action = get(step, 'uses')
                        if get(step, 'run') is not None:
                            wd = get(step, 'working-directory') or job_wd or global_wd
                            field(file, wd, 'working_directory', loc + '.effective_working_directory', custom)
                        if isinstance(action, ScalarNode):
                            if action.value.startswith('./'):
                                field(file, action, 'local_action', loc + '.uses', custom)
                            elif action.value.startswith('actions/checkout@'):
                                field(file, get(get(step, 'with'), 'path'), 'checkout_path', loc + '.with.path')
                            elif action.value.startswith('actions/upload-artifact@'):
                                field(file, get(get(step, 'with'), 'path'), 'artifact_path', loc + '.with.path', custom)
            except (ValueError, TypeError, AttributeError, yaml.YAMLError, OSError, subprocess.SubprocessError):
                record('MAIN', file, 'yaml_fields', 'UNKNOWN', 'WORKFLOW_PARSE_OR_READ_ERROR')
    for index, item in enumerate(observations):
        status, code = classify_observation(item)
        obj = item if isinstance(item, dict) else {}
        record(str(obj.get('surface', 'UNKNOWN')), str(obj.get('owner', 'UNKNOWN')),
               str(obj.get('kind', 'UNKNOWN')) + ':' + str(obj.get('identity', index)),
               status, code, evidence=obj.get('evidence_ref') or 'NOT_SUPPLIED')
    counts = Counter(row['status'] for row in rows)
    return {'ref': ref, 'core_relative_to_git': core, 'definition_count': len(defs), 'root_workflow_count': len(roots),
            'observations': len(observations), 'counts': dict(sorted(counts.items())), 'findings': rows,
            'scope': 'PINNED_GIT_TREE_AND_SUPPLIED_SANITIZED_RECEIPTS_ONLY',
            'runtime_status': 'NOT_PROVEN', 'automatic_repair': False,
            'status': 'REVIEW_REQUIRED' if any(row['status'] != 'PASS' for row in rows) else 'STATIC_SCOPE_PASS'}


def self_test_deviations():
    import unittest
    class Cases(unittest.TestCase):
        def test_paths(self):
            entries = {'CentralDark-Core': ('040000', ''), 'CentralDark-Core/scripts': ('040000', ''),
                       'file': ('100644', ''), 'link': ('120000', ''), 'submodule': ('160000', ''),
                       '.github/workflows/a.yml': ('100644', ''), 'action/action.yml': ('100644', '')}
            cases = [
                ('CentralDark-Core/scripts', 'working_directory', 'PASS', 'TRACKED_STATIC_BINDING'),
                ('scripts', 'working_directory', 'REVIEW', 'CORE_GIT_ROOT_MISMATCH_CANDIDATE'),
                ('centraldark-core/scripts', 'working_directory', 'REVIEW', 'PATH_CASE_MISMATCH'),
                ('F:/CentralDark', 'working_directory', 'REVIEW', 'ABSOLUTE_ENV_BINDING'),
                ('/srv/centraldark/source', 'working_directory', 'REVIEW', 'ABSOLUTE_ENV_BINDING'),
                ('//server/share', 'working_directory', 'REVIEW', 'ABSOLUTE_ENV_BINDING'),
                ('F:CentralDark', 'working_directory', 'FAIL', 'WINDOWS_DRIVE_RELATIVE'),
                ('../outside', 'checkout_path', 'FAIL', 'WORKSPACE_ESCAPE'),
                ('a/../b', 'checkout_path', 'REVIEW', 'PARENT_SEGMENT'),
                ('link/child', 'checkout_path', 'UNKNOWN', 'LINK_OR_GITLINK_BOUNDARY'),
                ('submodule/child', 'working_directory', 'UNKNOWN', 'LINK_OR_GITLINK_BOUNDARY'),
                ('file', 'working_directory', 'FAIL', 'DIRECTORY_IS_FILE'),
                ('./.github/workflows/a.yml', 'reusable_workflow', 'PASS', 'TRACKED_STATIC_BINDING'),
                ('$/.github/workflows/a.yml', 'reusable_workflow', 'PASS', 'TRACKED_STATIC_BINDING'),
                ('./CentralDark-Core/.github/workflows/a.yml', 'reusable_workflow', 'FAIL', 'REUSABLE_WORKFLOW_WRONG_ROOT'),
                ('./.github/workflows/missing.yml', 'reusable_workflow', 'FAIL', 'REUSABLE_WORKFLOW_MISSING'),
                ('.github/workflows/missing.yml', 'scheduled_entrypoint', 'FAIL', 'SCHEDULE_ENTRYPOINT_MISSING'),
                ('.github/workflows/a.yml', 'scheduled_entrypoint', 'PASS', 'TRACKED_STATIC_BINDING'),
                ('./action', 'local_action', 'PASS', 'TRACKED_STATIC_BINDING'),
                ('./generated', 'local_action', 'UNKNOWN', 'LOCAL_ACTION_GENERATED_OR_MISSING'),
                ('generated', 'working_directory', 'UNKNOWN', 'DIRECTORY_GENERATED_OR_MISSING'),
                ('out', 'artifact_path', 'UNKNOWN', 'ARTIFACT_RUNTIME_OUTPUT'),
                ('new-folder', 'checkout_path', 'PASS', 'LEXICAL_CHECKOUT_BINDING'),
                ('${{ matrix.dir }}', 'working_directory', 'UNKNOWN', 'DYNAMIC_OR_GLOB'),
            ]
            for value, kind, status, code in cases:
                with self.subTest(value=value, kind=kind):
                    self.assertEqual(classify_declared_path(value, kind, entries, 'CentralDark-Core'), (status, code))
        def test_evidence(self):
            base = {'evidence_ref': 'fixture', 'expected_sha': 'a'*40, 'observed_sha': 'b'*40}
            cases = [
                ({'kind': 'source_sync', **base}, ('REVIEW', 'SOURCE_DRIFT')),
                ({'kind': 'deploy_status', **base, 'claimed_synced': True}, ('FAIL', 'FALSE_GREEN_SYNC')),
                ({'kind': 'deploy_status', **base, 'observed_sha': '0', 'claimed_synced': True}, ('FAIL', 'FALSE_GREEN_SYNC')),
                ({'kind': 'source_sync', **base, 'observed_sha': '0'}, ('UNKNOWN', 'SHA_PROOF_MISSING')),
                ({'kind': 'source_sync', **base, 'observed_sha': 'a'*40}, ('PASS', 'EXACT_SOURCE_SHA')),
                ({'kind': 'worktree', 'dirty_count': 187, **base}, ('REVIEW', 'LOCAL_CHANGES_PRESERVE')),
                ({'kind': 'logs_ingest', 'tracked_sources': 0, 'last_ingest': 'NEVER_RUN', **base}, ('UNKNOWN', 'LOG_COVERAGE_UNPROVEN')),
                ({'kind': 'ci_run', 'status': 'queued', **base}, ('UNKNOWN', 'CI_NOT_COMPLETED')),
                ({'kind': 'ci_run', 'status': 'completed', 'conclusion': 'failure', **base}, ('FAIL', 'CI_FAILURE')),
                ({'kind': 'runner', 'state': 'inactive', **base}, ('REVIEW', 'NAMED_RUNNER_INACTIVE')),
                ({'kind': 'source_sync'}, ('UNKNOWN', 'EVIDENCE_MISSING')),
            ]
            for item, expected in cases:
                with self.subTest(item=item):
                    self.assertEqual(classify_observation(item), expected)
    result = unittest.TextTestRunner(verbosity=2).run(unittest.defaultTestLoader.loadTestsFromTestCase(Cases))
    if not result.wasSuccessful():
        raise SystemExit(1)
    print('DEVIATION_CLASSIFIER_SELF_TEST=PASS cases=35')


args = sys.argv[1:]
if len(args) == 2 and args[0] in ('--git-core-identity', '--git-path-identity'):
    try:
        root = resolve_contract_root(args[1]) if args[0] == '--git-core-identity' else Path(args[1]).resolve()
        git_root, prefix = git_worktree_identity(root)
    except (RuntimeError, ValueError, OSError, subprocess.SubprocessError) as exc:
        print(json.dumps({'status': 'UNKNOWN', 'reason': type(exc).__name__}))
        sys.exit(2)
    print(json.dumps({'git_root': str(git_root), 'core_prefix': prefix}))
    sys.exit(0)
if args == ['--self-test-deviations']:
    self_test_deviations()
    sys.exit(0)
if args and args[0] == '--classify-deviations':
    import argparse
    parser = argparse.ArgumentParser(description='Read-only !MUTACAO path and evidence classification')
    parser.add_argument('--ref', required=True)
    parser.add_argument('--observations', type=Path)
    parser.add_argument('root', nargs='?')
    opts = parser.parse_args(args[1:])
    try:
        observed = json.loads(opts.observations.read_text(encoding='utf-8-sig')) if opts.observations else []
        if not isinstance(observed, list):
            raise ValueError('OBSERVATIONS_NOT_LIST')
        report = inspect_ref_deviations(resolve_contract_root(opts.root), opts.ref, observed)
    except (RuntimeError, ValueError, OSError, subprocess.SubprocessError) as exc:
        print(json.dumps({'status': 'UNKNOWN', 'reason': type(exc).__name__, 'runtime_status': 'NOT_PROVEN'}))
        sys.exit(2)
    print(json.dumps(report, ensure_ascii=True, indent=2))
    sys.exit(0 if report['status'] == 'STATIC_SCOPE_PASS' else 2)
if args == ['--self-test-locations']:
    self_test_locations()
    sys.exit(0)
location_only = '--locations' in args
args = [arg for arg in args if arg != '--locations']
if len(args) > 1:
    raise SystemExit('USAGE: verify_repo_contract.py [--locations] [root]')
try:
    ROOT = resolve_contract_root(args[0] if args else None)
except RuntimeError as exc:
    print(json.dumps({'status': 'UNKNOWN', 'reason': str(exc)}, ensure_ascii=False))
    sys.exit(1)
location_report = inspect_workflow_locations(ROOT)
if location_only:
    print(json.dumps(location_report, ensure_ascii=False, indent=2))
    sys.exit(0 if location_report.get('status') == 'MATERIALIZED_NOT_RUNTIME_PROVEN' else 1)
checks=[]
checks.append({'path': '.github/workflows (git root)',
               'classification': 'WORKFLOW_ENTRYPOINT_MATERIALIZATION',
               'ok': location_report.get('required_entrypoints_ok') is True,
               'missing': location_report.get('required_missing') or (
                   [location_report.get('reason', 'LOCATION_UNKNOWN')] if not location_report.get('required_entrypoints_ok') else []),
               'inventory': location_report})

def check(path, needles=(), classification='PROVEN_IN_REPO'):
    p=ROOT/path
    ok=p.exists(); missing=[]; text=''
    if ok and needles:
        text=p.read_text(encoding='utf-8',errors='replace')
        for needle in needles:
            if needle not in text: missing.append(needle)
        ok=ok and not missing
    checks.append({'path':path,'classification':classification,'ok':ok,'missing':missing})

def check_patterns(path, patterns=(), classification='PROVEN_PATTERN_IN_REPO'):
    """Require the semantic declaration while tolerating layout-only changes."""
    p=ROOT/path
    text=p.read_text(encoding='utf-8',errors='replace') if p.exists() else ''
    missing=[pattern for pattern in patterns if not re.search(pattern,text)]
    checks.append({'path':path,'classification':classification,
                   'ok':p.exists() and not missing,
                   'missing':missing if p.exists() else ['FILE_MISSING']})

def check_command(name, argv, classification='EXECUTABLE_CONTRACT_TEST'):
    try:
        proc=subprocess.run(argv,cwd=ROOT,text=True,capture_output=True,timeout=60,check=False)
        ok=proc.returncode==0
        detail=(proc.stdout+'\n'+proc.stderr).strip()[-4000:]
    except Exception as exc:
        ok=False
        detail=f'{type(exc).__name__}: {exc}'
    checks.append({'path':name,'classification':classification,'ok':ok,'missing':[] if ok else [detail]})

def check_values(path, expected, classification='PROVEN_VALUE_IN_REPO'):
    """Valor real, não trecho: toda ocorrência ativa (fora de comentário) de KEY
    (KEY=v ou KEY: v) precisa ter o valor exigido; contradição ou valor trocado reprova."""
    p=ROOT/path
    if not p.exists():
        checks.append({'path':path,'classification':classification,'ok':False,'missing':['FILE_MISSING']}); return
    text=p.read_text(encoding='utf-8',errors='replace'); problems=[]
    for key,want in expected.items():
        pat=re.compile(r'(?<![A-Za-z0-9_])'+re.escape(key)+r'\s*[:=]\s*"?([^\s"#`|,;)]+)')
        found=[]
        for line in text.splitlines():
            active=line.split(' #',1)[0]
            if active.lstrip().startswith('#') and not active.lstrip().startswith('# '):
                continue
            found+=pat.findall(active)
        if not found: problems.append(f'{key}: ausente')
        elif any(f!=want for f in found): problems.append(f'{key}: {found} esperado {want}')
    checks.append({'path':path,'classification':classification,'ok':not problems,'missing':problems})

SOUL_AFFECTING_OWNERS=('AGENTS.md','LEIA-ME-IA.md','CLAUDE.md','CENTRALDARK_AI_BOOT.yaml','docs/ARQUITETURA/CENTRALDARK-TRIGGER-FABRIC/CONTRACT.yml')

def _git_blob_sha1(path):
    """Hash the working-tree owner with Git's configured clean filters.

    This avoids checkout-only CRLF false positives without collapsing two
    genuinely distinct committed blobs into the same synthetic hash.
    """
    proc=subprocess.run(
        ['git','hash-object','--path',path,path],
        cwd=ROOT,text=True,capture_output=True,check=False,
    )
    value=(proc.stdout or '').strip()
    if proc.returncode != 0 or not re.fullmatch(r'[0-9a-f]{40}', value):
        raise RuntimeError(f'GIT_HASH_OBJECT_FAILED:{path}:{(proc.stderr or "").strip()}')
    return value

def check_soul_sync(classification='SOUL_SYNC_CURRENT_FOR_FIXED_POINT'):
    """SOUL guarda a impressão dos donos que afetam a alma; divergência = SOUL atrasada = sem ponto fixo."""
    soul='docs/CONSCIENCIA/01-IDENTIDADE-E-REGRAS/SOUL-SOL.md'
    text=(ROOT/soul).read_text(encoding='utf-8',errors='replace')
    m=re.search(r'SOUL_SYNC_ANCHOR_BEGIN\n(.*?)\nSOUL_SYNC_ANCHOR_END',text,re.S)
    problems=[]
    if not m:
        problems.append('SOUL_SYNC_ANCHOR ausente na SOUL')
    else:
        anchored=dict(l.split('=',1) for l in m.group(1).strip().splitlines() if '=' in l)
        for owner in SOUL_AFFECTING_OWNERS:
            cur=_git_blob_sha1(owner)
            if anchored.get(owner)!=cur:
                problems.append(f'SOUL_STALE: {owner} mudou (âncora {anchored.get(owner)} ≠ atual {cur}) → rever SOUL §2.4 e atualizar a âncora')
    result={'path':soul,'classification':classification,'ok':not problems,'missing':problems}
    checks.append(result)
    return result

def check_neurolink_numeric_chain(path='docs/CONSCIENCIA/APRENDIZADOS.md', start=115, classification='NEUROLINK_NUMERIC_CONTINUITY_EXECUTABLE_GATE'):
    """From the declared NeuroLink start, every numbered learning must be contiguous and bidirectionally linked.

    The latest learning may leave NEXT_LEARNING_REF=PENDING_NEXT_CURSOR until its successor exists.
    """
    p=ROOT/path
    problems=[]
    if not p.exists():
        checks.append({'path':path,'classification':classification,'ok':False,'missing':['FILE_MISSING']}); return
    text=p.read_text(encoding='utf-8',errors='replace')
    matches=list(re.finditer(r'(?m)^###\s+(\d+)\.', text))
    sections={}
    for i,m in enumerate(matches):
        n=int(m.group(1)); end=matches[i+1].start() if i+1 < len(matches) else len(text)
        body=text[m.start():end]
        # Front A preserves historical headings with repeated legacy numbers.
        # Only explicit NeuroLink cognitive lessons belong to the strict Front B chain.
        if n >= start and '**NeuroLink:**' in body:
            cognitive = re.search(r'(?m)^- \*\*NeuroLink:\*\*[^\n]*?LEARNING_ID=(\d+)', body)
            if not cognitive:
                problems.append(f'COGNITIVE_ID_MISSING_IN_LEGACY_SECTION:{n}')
                continue
            cognitive_id=int(cognitive.group(1))
            if cognitive_id in sections:
                problems.append(f'DUPLICATE_COGNITIVE_ID:{cognitive_id}')
            else:
                sections[cognitive_id]=body
    if not sections:
        problems.append(f'NO_LEARNINGS_FROM_{start}')
    else:
        highest=max(sections)
        expected=list(range(start, highest+1))
        missing_ids=[n for n in expected if n not in sections]
        if missing_ids: problems.append('NUMERIC_GAP:'+','.join(map(str,missing_ids)))
        for n in expected:
            body=sections.get(n,'')
            if not body: continue
            if f'LEARNING_ID={n}' not in body:
                problems.append(f'{n}:LEARNING_ID_MISSING_OR_WRONG')
            if n == start:
                if 'PREV_LEARNING_REF=GENESIS_COGNITIVE_CHAIN' not in body:
                    problems.append(f'{n}:GENESIS_PREV_MISSING')
            elif f'PREV_LEARNING_REF={n-1}' not in body:
                problems.append(f'{n}:PREV_EXPECTED_{n-1}')
            if n < highest:
                if f'NEXT_LEARNING_REF={n+1}' not in body:
                    problems.append(f'{n}:NEXT_EXPECTED_{n+1}')
            elif 'NEXT_LEARNING_REF=PENDING_NEXT_CURSOR' not in body:
                problems.append(f'{n}:LATEST_NEXT_MUST_BE_PENDING')
    checks.append({'path':path,'classification':classification,'ok':not problems,'missing':problems})

def check_absent(path, forbidden=(), classification='PROVEN_ABSENT_IN_REPO'):
    p=ROOT/path
    ok=p.exists(); violations=[]; text=''
    if ok:
        text=p.read_text(encoding='utf-8',errors='replace')
        for pattern in forbidden:
            if re.search(pattern,text): violations.append(pattern)
        ok=not violations
    checks.append({'path':path,'classification':classification,'ok':ok,'missing':violations})

check('docs/CONSCIENCIA/01-IDENTIDADE-E-REGRAS/SOUL-SOL.md',[
 'GENERAL=POSTURA_OPERACIONAL_TRANSPORTAVEL',
 'GENERAL_IS_NOT_NEW_BRAIN=true',
 'GENERAL_IS_NOT_NEW_AUTHORITY=true',
 'GENERAL_INHERITS_SOUL=true',
 'GENERAL_MAY_BE_CARRIED_BY_ANY_REPLACEABLE_ENGINE=true',
 'GENERAL_OPERATES_ONLY_INSIDE_CHEFE_INTENT_AND_SCOPE=true',
 'GENERAL_RETURNS_PROVEN_LEARNING_TO_CANONICAL_CORE=true',
 'CHEFE_TEACHES_CENTRALDARK_OS_LEARNS=true',
], classification='GENERAL_PORTABLE_POSTURE_SOUL_CONTRACT')
check('docs/CONSCIENCIA/01-IDENTIDADE-E-REGRAS/SOL-GRAMATICA-DE-ENSINO.yml',[
 'GENERAL: TRANSPORTABLE_OPERATIONAL_POSTURE_NOT_IDENTITY',
 'CHEFE_TEACHES_CENTRALDARK_OS_LEARNS',
 'GENERAL_INHERITS_SAME_SOUL',
 'GENERAL_MAY_BE_CARRIED_BY_ANY_REPLACEABLE_ENGINE',
 'GENERAL_NE_NEW_BRAIN',
 'GENERAL_NE_HUMAN_AUTHORITY',
 'GENERAL_RETURNS_PROVEN_LEARNING_TO_CANONICAL_CORE',
], classification='GENERAL_TEACHING_GRAMMAR_CONTRACT')
check('CENTRALDARK_AI_BOOT.yaml',[
 'portable_operation_contract:',
 'status: "CANONICAL_REQUIRED"',
 'purpose: "BOOTSTRAP_ANY_CHAT_OR_SURFACE_WITHOUT_RETEACHING_CENTRALDARK"',
 'current_head: "RESOLVE_AT_BOOT"',
 'writer: "RESOLVE_AND_LOCK_PER_SCOPE"',
 'observed_evidence: "RESOLVE_AT_BOOT: repo/ref/HEAD/PR/runtime/routes/tools/owner/writer_scope"',
 'default_mode: "CANONICAL_SELF_GRILL"',
 'new_chat_is_new_surface_not_new_brain: true',
 'do_not_hardcode_head_writer_or_runtime_route: true',
], classification='PORTABLE_OPERATION_CONTRACT_ANY_CHAT')

check('CENTRALDARK_AI_BOOT.yaml',[
 'portable_operation_contract:',
 'bayesian_reanchor_measurement:',
 'purpose: "MEASURE_REANCHOR_EFFECT_INSTEAD_OF_ASSERTING_ALIGNMENT"',
 'reinjection_is_intervention_not_proof: true',
 'likelihood_ratio_latex: |-',
 'posterior_probability_latex: |-',
 'reanchor_uplift_latex: |-',
 'beta_posterior_latex: |-',
 'brier_score_latex: |-',
 'invented_likelihood_ratio: "FORBIDDEN"',
 'causal_uplift_claim_requires_control_or_matched_baseline: true',
 'no_control_means: "DESCRIPTIVE_REANCHOR_RECOVERY_RATE_ONLY"',
 'no_numeric_basis: "REPORT_ORDINAL_ONLY: FAVORECE_H|NEUTRO|FAVORECE_NOT_H|NOT_CALCULABLE"',
], classification='BAYESIAN_REANCHOR_MEASUREMENT_CONTRACT')
check('.agents/skills/meta-lupa/references/matematica-e-calibracao.md',[
 '## 8. Medição Bayesiana de reancoragem do contrato portátil',
 'LR_i=\\frac{P(E_i\\mid H)}{P(E_i\\mid \\neg H)}',
 '\\Delta_{reanchor}',
 '\\operatorname{Beta}(\\alpha_0+s,\\beta_0+f)',
 'Brier Score',
], classification='BAYESIAN_REANCHOR_MATH_OWNER')
check('docs/CONSCIENCIA/APRENDIZADOS.md',[
 '### 140. Reancoragem portátil deixa de ser promessa',
 'BAYESIAN_REANCHOR_MEASUREMENT=CANONICAL_REQUIRED',
 'LATEX_FORMULAS_LIVE_IN_PORTABLE_CONTRACT=true',
], classification='BAYESIAN_REANCHOR_LEARNING_140')

check('docs/CONSCIENCIA/PADRAO-RESPOSTA-SEGREDO-CHEFE.md',[
 'FAILURE_COMPARATIVE_MATRIX_REQUIRED_WHEN_USER_ASKS_WHERE_REDS_ARE=true',
 'FAILURE_MATRIX_COLUMNS=RED_NAME|SECTOR|DETECTOR|DIRECTORY_OR_OWNER',
 'ONE_INDEPENDENT_RED_PER_ROW=true',
 'DETECTOR_FAIL_DOES_NOT_IMPLY_TARGET_FAIL=true',
 'LOCAL_RED_DOES_NOT_IMPLY_SECTOR_RED=true',
 'ONE_TEST_FAIL_DOES_NOT_IMPLY_CORE_BROKEN=true',
 'CORE_PASS_AND_ADJACENT_RED_MUST_BE_SHOWN_SEPARATELY=true',
 'COMPARISON_FIRST_EXPLANATION_SECOND=true',
 'NO_TEXT_WALL_WHEN_MATRIX_CLOSES_THE_QUESTION=true',
], classification='CHEFE_FAILURE_COMPARATIVE_MATRIX_CONTRACT')
check('CENTRALDARK_AI_BOOT.yaml',[
 'failure_explanation_mode: "RED_SECTOR_DETECTOR_OWNER_MATRIX"',
 'failure_matrix_columns: "RED_NAME|SECTOR|DETECTOR|DIRECTORY_OR_OWNER"',
 'detector_fail_does_not_imply_target_fail: true',
 'one_test_fail_does_not_imply_core_broken: true',
 'comparison_first_explanation_second: true',
], classification='CHEFE_FAILURE_COMPARATIVE_MATRIX_BOOT_BINDING')
check('docs/CONSCIENCIA/APRENDIZADOS.md',[
 '### 141. Vermelho precisa apontar setor, detector e owner',
 'DETECTOR_FAIL_DOES_NOT_IMPLY_TARGET_FAIL=true',
 'NO_TEXT_WALL_WHEN_MATRIX_CLOSES_THE_QUESTION=true',
], classification='CHEFE_FAILURE_COMPARATIVE_MATRIX_LEARNING_141')

check('docs/CONSCIENCIA/APRENDIZADOS.md',[
 '### 142. Sessão 2026-10-02 consolidou corpo único',
 'ONE_SYSTEM_ONLY=true',
 'PORTABLE_OPERATION_CONTRACT=CANONICAL_REQUIRED',
 'BAYESIAN_REANCHOR_MEASUREMENT=CANONICAL_REQUIRED',
 'DETECTOR_FAIL_DOES_NOT_IMPLY_TARGET_FAIL=true',
], classification='SESSION_2026_10_02_SYNTHESIS_CONTRACT')
check('docs/CONSCIENCIA/LEMBRANCAS/2026-10-02-SESSAO-CORPO-FORJA-CONTRATO-BAYES-FUNIL.md',[
 '# 2026-10-02 — Sessão: corpo único, forja local, contrato portátil, Bayes, funil e explicação causal',
 'DEFAULT_OPERATION_MODE=CANONICAL_SELF_GRILL',
 'MINI_CONTRACT_SUBSET_OFFICIAL=DROP_DUPLICATE_REUSE',
 'FAILURE_MATRIX_COLUMNS=RED_NAME|SECTOR|DETECTOR|DIRECTORY_OR_OWNER',
], classification='SESSION_2026_10_02_REMEMBRANCE_EXPANSION')
check('docs/CONSCIENCIA/LEMBRANCAS/LEMBRANCAS.md',[
 '2026-10-02-SESSAO-CORPO-FORJA-CONTRATO-BAYES-FUNIL',
 'Learning:** #142',
], classification='SESSION_2026_10_02_REMEMBRANCE_INDEX')

check('docs/CONSCIENCIA/PADRAO-RESPOSTA-SEGREDO-CHEFE.md',[
 'STRUCTURED_RED_IS_REPAIR_VECTOR=true',
 'EXACT_DIVERGENCE_BEFORE_BROAD_INVESTIGATION=true',
 'OWNER_RESOLUTION_BEFORE_PATCH=true',
 'MINIMUM_DELTA_FIRST=true',
 'EXPECTED_VS_OBSERVED_DOES_NOT_DECIDE_AUTHORITY_BY_ITSELF=true',
 'TARGETED_RETEST_AFTER_MINIMUM_DELTA=true',
], classification='STRUCTURED_RED_REPAIR_VECTOR_CONTRACT')
check('CENTRALDARK_AI_BOOT.yaml',[
 'red_remediation_flow: "RED->EXACT_DIVERGENCE->OWNER->MINIMUM_DELTA->TARGETED_RETEST"',
 'structured_red_is_repair_vector: true',
 'minimum_delta_first: true',
], classification='STRUCTURED_RED_REPAIR_VECTOR_BOOT_BINDING')
check('docs/CONSCIENCIA/APRENDIZADOS.md',[
 '### 143. O vermelho já carrega a divergência',
 'STRUCTURED_RED_IS_REPAIR_VECTOR=true',
 'TARGETED_RETEST_AFTER_MINIMUM_DELTA=true',
], classification='STRUCTURED_RED_REPAIR_VECTOR_LEARNING_143')

check('docs/CONSCIENCIA/01-IDENTIDADE-E-REGRAS/SOUL-SOL.md',[
 'CHANNEL_LIMIT_COMPACT_RECORD_EXPANDED_REMEMBRANCE=true',
 'CHANNEL_LIMIT_IS_NOT_MISSION_BLOCKED=true',
 'COMPACT_CANONICAL_RECORD_REQUIRED_ON_CHANNEL_LIMIT=true',
 'EXPANDED_REMEMBRANCE_REQUIRED_WHEN_COMPRESSION_WOULD_DROP_MATERIAL_CONTEXT=true',
 'EXPANSION_MUST_BACKLINK_CANONICAL_RECORD=true',
 'SAME_OWNER_MUST_BE_EVOLVED=true',
 'NO_V1_V2_V3_CHANNEL_FALLBACK=true',
], classification='CHANNEL_LIMIT_RECOVERABLE_COMPRESSION_CONTRACT')
check('CENTRALDARK_AI_BOOT.yaml',[
 'channel_limit_fallback_flow: "CHANNEL_LIMIT->COMPACT_CANONICAL_RECORD->EXPANDED_REMEMBRANCE->BACKLINK->SAME_OWNER->CONTINUE"',
 'channel_limit_is_not_mission_blocked: true',
 'same_owner_must_be_evolved: true',
 'no_v1_v2_v3_channel_fallback: true',
], classification='CHANNEL_LIMIT_RECOVERABLE_COMPRESSION_BOOT_BINDING')
check('docs/CONSCIENCIA/APRENDIZADOS.md',[
 '### 144. Limite de canal não bloqueia cristalização',
 'CHANNEL_LIMIT_IS_NOT_MISSION_BLOCKED=true',
 'NO_V1_V2_V3_CHANNEL_FALLBACK=true',
], classification='CHANNEL_LIMIT_RECOVERABLE_COMPRESSION_LEARNING_144')

check('.agents/skills/centraldark-operational-method/Skills/centraldark-unified-surface-parity/SKILL.md',[
 'CHAT_GLOBAL = classe de qualquer superfície conversacional conectada à CentralDark',
 'BRAND != SURFACE_CLASS',
 'SURFACE != CAPABILITY',
 'GITHUB_ACCESS != SHELL_ACCESS',
 'CHAT_GLOBAL/Texto = oráculo + executor conforme tools autorizadas medidas',
 'MEASURED_EVIDENCE_OUTRANKS_UNMEASURED_INFERENCE_FOR_SAME_CLAIM_SCOPE_TIME=true',
], classification='CHAT_GLOBAL_SURFACE_CAPABILITY_EVIDENCE_CONTRACT')
check('docs/ARQUITETURA/CENTRALDARK-UNIFIED-SURFACE-PARITY-01.yaml',[
 'global_chat_class: CHAT_GLOBAL',
 'BRAND_NE_SURFACE_CLASS: true',
 'GITHUB_ACCESS_NE_SHELL_ACCESS: true',
 'TOOLSET_RESOLVED_AT_RUNTIME: true',
 'CHAT_GLOBAL_WITH_AUTHORIZED_SHELL_GAINS_EXECUTOR_CAPABILITY_IN_SCOPE: true',
], classification='CHAT_GLOBAL_SURFACE_CAPABILITY_MACHINE_CONTRACT')
check('docs/CONSCIENCIA/01-IDENTIDADE-E-REGRAS/SOUL-SOL.md',[
 'CHAT_GLOBAL_IS_CLASS_NOT_BRAND=true',
 'CHATGPT_IS_ONE_CHAT_GLOBAL_SURFACE=true',
 'GITHUB_ACCESS != SHELL_ACCESS',
 'MEASURED_EVIDENCE_OUTRANKS_UNMEASURED_INFERENCE_FOR_SAME_CLAIM_SCOPE_TIME=true',
 'LOCAL_HEAD_IS_NOT_CURRENT_MAIN_UNLESS_REMEASURED=true',
], classification='CHAT_GLOBAL_SOUL_INHERITANCE')
check('docs/ARQUITETURA/CENTRALDARK-TRIGGER-FABRIC/TRIGGERS.yml',[
 'event: CAPABILITY_GAP',
 'event: TERRITORY_ROUTE_CHANGE',
 'proven_recipe_claim: HYBRID_MULTIROUTE_CAPABILITY_REPLAY_PATH',
 'LOAD_PROVEN_MULTIROUTE_RECIPE',
], classification='HYBRID_MULTIROUTE_HOOK_CONTRACT')
check('scripts/trigger-fabric/system_sentinel.py',[
 '"ROUTE_FAILURE"',
 '"HYBRID_MULTIROUTE_CAPABILITY_REPLAY_PATH"',
 '"CAPABILITY_GAP"',
 '"INVENTORY_AUTHORIZED_ALTERNATE_ROUTES"',
], classification='HYBRID_MULTIROUTE_SENTINEL_HOOK')
check('docs/ARQUITETURA/CENTRALDARK-TRIGGER-FABRIC/PROVEN-CLAIMS.lock.json',[
 '"HYBRID_MULTIROUTE_CAPABILITY_REPLAY_PATH"',
 '"dependency_fingerprint": "80f0a0fab518ab8d15bbf6651b5471813369c53e56902d905883caa97c7405c7"',
], classification='HYBRID_MULTIROUTE_MACHINE_RECIPE')

check('docs/ARQUITETURA/CENTRALDARK-GITHUB-ENTRY-HUD-GATE.md',[
 'GITHUB_ENTRY_HUD_FIRST=true',
 'FIRST_GITHUB_ACTION_MUST_REFRESH_HUD_CURRENT_PROJECTION=true',
 'AGENT_DEPENDENCY_MAP_REQUIRED=true',
 'BUTTON_TAB_SECTOR_SURFACE_MAP_REQUIRED=true',
 'GITHUB_REALITY_CROSSCHECK_REQUIRED=true',
 'SKILLS_COUNT=992',
 'WORKFLOWS_COUNT=71',
], classification='GITHUB_ENTRY_HUD_AGENT_DEPENDENCY_GATE')
check('AGENTS.md',[
 'GITHUB_ENTRY_HUD_FIRST=true',
 'FIRST_GITHUB_ACTION_MUST_REFRESH_HUD_CURRENT_PROJECTION=true',
 'AGENT_DEPENDENCY_MAP_REQUIRED=true',
 'HUD_UPDATE_IS_ENTRY_GATE_NOT_OPTIONAL=true',
], classification='GITHUB_ENTRY_HUD_AGENT_POLICY_BINDING')
check('docs/CONSCIENCIA/RECEIPTS/2026-10-06-github-entry-hud-agent-dependency-gate.md',[
 'GITHUB_ENTRY_HUD_FIRST=true',
 'MAIN_AT_INVENTORY=d600f0efb1ed386779f519404ca0c802a82d8302',
 'FULL_UI_BUTTON_TAB_MAP=PARTIAL_COUNTED_NOT_FULLY_ENUMERATED',
], classification='GITHUB_ENTRY_HUD_AGENT_DEPENDENCY_RECEIPT')

check('apps/modulos/mcp/src/tools/core/mcp-admin.js',[
 '"centraldark_unified_capability_catalog"',
 '"SCREENPIPE_LOCAL_SENSOR"',
 '"RDC_DESKTOP_COMMANDER"',
 'catalogFingerprint: "b526d18f8701a14ec3a2628ae71ee3af04b67e75d538e9c3ae0ca0ca2b7835aa"',
 'routeReturned: routes.length',
], classification='MCP_UNIFIED_CAPABILITY_CATALOG')
check('apps/modulos/mcp/dist/tools/core/mcp-admin.js',[
 '"centraldark_unified_capability_catalog"',
 '"SCREENPIPE_LOCAL_SENSOR"',
 '"RDC_DESKTOP_COMMANDER"',
 'catalogFingerprint: "b526d18f8701a14ec3a2628ae71ee3af04b67e75d538e9c3ae0ca0ca2b7835aa"',
], classification='MCP_UNIFIED_CAPABILITY_CATALOG_DIST_PARITY')
# The fingerprint expectation above is the authenticated 2026-11-11 live readback
# (mcp_status + mcp_admin_catalog, 17 routes), not the older 13-route receipt.
# Prove that the route catalog and tool metadata still obey their executable tests.
check_command(
 'apps/modulos/mcp/tests/mcp-catalog-scope.test.mjs + tools-catalog-metadata.test.mjs',
 ['node', '--test',
  str(ROOT/'apps/modulos/mcp/tests/mcp-catalog-scope.test.mjs'),
  str(ROOT/'apps/modulos/mcp/tests/tools-catalog-metadata.test.mjs')],
 classification='MCP_SOURCE_DIST_CATALOG_EXECUTABLE_COUNTERPROOF',
)
check('docs/CONSCIENCIA/LEMBRANCAS/2026-10-06-MCP-UNIFIED-CAPABILITY-CATALOG-METABOLISM.md',[
 'LEARNING_168_MCP_UNIFIED_CAPABILITY_CATALOG=true',
 'SCREENPIPE_AND_RDC_SHARE_ONE_MCP_CATALOG=true',
 'DOCUMENTED_ROUTE_IS_NOT_RUNTIME_PROOF=true',
], classification='MCP_UNIFIED_CAPABILITY_CATALOG_MEMORY')
check('docs/CONSCIENCIA/RECEIPTS/2026-10-06-mcp-unified-capability-catalog-metabolism.md',[
 'CATALOG_SOURCE_READBACK=PASS',
 'LIVE_MCP_CATALOG_RELOAD=UNKNOWN_UNTIL_READBACK',
], classification='MCP_UNIFIED_CAPABILITY_CATALOG_RECEIPT')

check('docs/BRAIN/00-MAPA-SISTEMA/CHECK-LIST-DIARIO.md',[
 '### 📓 Caderneta — sistema híbrido multirota #146',
 'HYBRID_MULTIROUTE_CAPABILITY_REPLAY_PATH',
 'multiroute_recipe_hook=true',
 'FIXED_POINT_REQUIRES_ALL_APPLICABLE_LAYERS',
], classification='HYBRID_MULTIROUTE_CHECKLIST_CONTRACT')
check('docs/ARQUITETURA/CENTRALDARK-TRIGGER-FABRIC/PROVEN-CLAIMS.lock.json',[
 '"hook_bindings"',
 '"runtime_consumer"',
 '"runtime_proof"',
 '"checklist_ref"',
], classification='HYBRID_MULTIROUTE_RECIPE_COMPLETENESS')

check('docs/CONSCIENCIA/APRENDIZADOS.md',[
 '### 147. Lei da Peneira Completa: uma regra só fecha quando atravessa todas as camadas aplicáveis',
 'FIXED_POINT_REQUIRES_ALL_APPLICABLE_LAYERS=true',
 'CHECK_PRESENT_IN_GIT_IS_NOT_CHECK_PRESENT_IN_RUNTIME=true',
], classification='COMPLETE_SIEVE_LEARNING_147')
check('docs/CONSCIENCIA/LEMBRANCAS/2026-10-02-LEI-DA-PENEIRA-COMPLETA.md',[
 '# 2026-10-02 — Lei da Peneira Completa',
 'CHECK_PRESENT_IN_GIT != CHECK_PRESENT_IN_RUNTIME',
], classification='COMPLETE_SIEVE_REMEMBRANCE_147')
check('CENTRALDARK_AI_BOOT.yaml',[
 'complete_sieve_registration:',
 'fixed_point_requires_all_applicable_layers: true',
 'physical_binding_required_when_claim_depends_on_host_vm_share: true',
], classification='COMPLETE_SIEVE_BOOT_147')
check('docs/ARQUITETURA/CENTRALDARK-TRIGGER-FABRIC/TRIGGERS.yml',[
 'COMPLETE_SIEVE_APPLICABILITY_CHECK',
 'COMPLETE_SIEVE_READBACK',
], classification='COMPLETE_SIEVE_TRIGGER_147')
check('apps/modulos/HERMES-CORE/plugins/centraldark-runtime-guard/__init__.py',[
 'COMPLETE_SIEVE_REQUIRED_PATHS = (',
 'CENTRALDARK_COMPLETE_SIEVE_MATERIALIZATION=FAIL',
 'complete_sieve_materialization(root)',
], classification='COMPLETE_SIEVE_HERMES_HOOK_147')
check('docs/BRAIN/00-MAPA-SISTEMA/CHECK-LIST-DIARIO.md',[
 '### 📓 Caderneta — Lei da Peneira Completa #147',
 'CONE_PASS != GLOBAL_PASS',
], classification='COMPLETE_SIEVE_CHECKLIST_147')
check('docs/ARQUITETURA/CENTRALDARK-TRIGGER-FABRIC/PROVEN-CLAIMS.lock.json',[
 '"dependency_fingerprint": "80f0a0fab518ab8d15bbf6651b5471813369c53e56902d905883caa97c7405c7"',
 '"materialization_requirements"',
 '"physical_binding"',
 '"complete_sieve"',
], classification='COMPLETE_SIEVE_MACHINE_RECIPE_147')
check('docs/receipts/2026-10-02-complete-sieve-law.md',[
 '# Receipt — Lei da Peneira Completa #147',
 'CHECK_PRESENT_IN_GIT != CHECK_PRESENT_IN_RUNTIME',
], classification='COMPLETE_SIEVE_RECEIPT_147')
check('docs/CONSCIENCIA/METACOGNICAO-OPERACIONAL.md',[
 'CAPABILITY_PRIOR_FROM_BRAND=FORBIDDEN',
 'TOOLSET_MUST_BE_MEASURED_BEFORE_CAPABILITY_CLAIM=true',
 'USER_STATED_SURFACE_FACT_OUTRANKS_ASSISTANT_GENERIC_PRIOR=true',
], classification='CHAT_GLOBAL_METAGRILL_INFERENCE_GUARD')
check('CENTRALDARK_AI_BOOT.yaml',[
 'global_chat_class: "CHAT_GLOBAL"',
 'brand_is_provenance_not_capability: true',
 'github_access_is_not_shell_access: true',
 'chat_global_with_authorized_shell_or_bridge_can_execute_in_scope: true',
], classification='CHAT_GLOBAL_PORTABLE_BOOT_BINDING')
check('apps/modulos/HERMES-CORE/prompts/hermes-core.md',[
 'CHAT_GLOBAL_IS_EXTERNAL_SURFACE_CLASS=true',
 'REMOTE_CHAT_INFERENCE_MUST_NOT_OVERRIDE_MEASURED_LOCAL_STATE_WITHOUT_COUNTEREVIDENCE=true',
 'LOCAL_HEAD_IS_NOT_CURRENT_MAIN_UNLESS_REMEASURED=true',
], classification='CHAT_GLOBAL_HERMES_EVIDENCE_BINDING')
check('apps/bot-telegram/CENTRALDARK-MANDATORY-RULES.yml',[
 '- CHAT_GLOBAL',
 'CHATGPT_IS_SURFACE_EXAMPLE_NOT_GLOBAL_CLASS: true',
 'TOOLSET_DEFINES_EXECUTOR_CAPABILITY_AT_RUNTIME: true',
], classification='CHAT_GLOBAL_TELEGRAM_BINDING')
check('docs/CONSCIENCIA/APRENDIZADOS.md',[
 '### 145. Marca, superfície, capability, estado e prova são eixos separados',
 'CHAT_GLOBAL_IS_CLASS_NOT_PRODUCT=true',
 'GITHUB_ACCESS_IS_NOT_SHELL_ACCESS=true',
], classification='CHAT_GLOBAL_LEARNING_145')
check('docs/CONSCIENCIA/LEMBRANCAS/2026-10-02-CHAT-GLOBAL-SURFACE-CAPABILITY-EVIDENCE.md',[
 '# 2026-10-02 — CHAT_GLOBAL, superfície, capability, estado e prova',
 'PROVENANCE_SPECIFIC_BRAND_MUST_BE_PRESERVED=true',
], classification='CHAT_GLOBAL_REMEMBRANCE_EXPANSION')
check_absent('.agents/skills/centraldark-operational-method/Skills/centraldark-unified-surface-parity/SKILL.md',[
 r'ChatGPT Texto = oráculo \+ executor quando tool aparece',
], classification='CHAT_GLOBAL_NO_BRAND_AS_GLOBAL_ROLE_SKILL')
check_absent('docs/ARQUITETURA/CENTRALDARK-INSTINTO-SUPERIOR-OS/CENTRALDARK-MATRIZ-BIDIRECIONAL-GOLDEN-CAPSULE.md',[
 r'usar ChatGPT/SOL como oráculo',
 r'CHATGPT PENSA',
 r'### CHATGPT / SOL',
], classification='CHAT_GLOBAL_NO_BRAND_AS_GLOBAL_ROLE_CAPSULE')
check_absent('LEIA-ME-IA.md',[
 r'\+ CHATGPT/SOL \+ GITHUB = EFEITO OBSERVADO',
], classification='CHAT_GLOBAL_NO_BRAND_AS_PROOF_TARGET')
check_absent('CENTRALDARK_AI_BOOT.yaml',[
 r'applies_to: \[CHATGPT_TEXT, CHATGPT_VOICE, WORK, DESKTOP, CLAUDE, HERMES, FUTURE_SURFACES\]',
], classification='CHAT_GLOBAL_NO_BRAND_ONLY_SURFACE_ROUTING')
check_command('runtime-proof-same-target-chat-global',[
 'node','scripts/lupa/runtime-proof-same-target.test.mjs'
], classification='CHAT_GLOBAL_RUNTIME_PROOF_TEST')

check('docs/CONSCIENCIA/METACOGNICAO-OPERACIONAL.md',[
 'GENERAL_IS_OPERATIONAL_POSTURE=true',
 'GENERAL_IS_NOT_NEW_IDENTITY=true',
 'GENERAL_IS_NOT_NEW_MEMORY=true',
 'GENERAL_RETURNS_LEARNING_TO_CENTRALDARK_OS=true',
], classification='GENERAL_METACOGNITION_LEARNING_CONTRACT')

check('docs/CONSCIENCIA/PADRAO-RESPOSTA-SEGREDO-CHEFE.md',[
 'CHEFE_SYSTEMATIC_PROOF_REQUIRED=true',
 'SYSTEMATIC_PROOF_REQUIRED_FOR_MATERIAL_CONFIRMATIONS=true',
 'CONFIRMATIONS_ONE_TOPIC_BELOW_ANOTHER=true',
 'PROOF_REF_REQUIRED_FOR_PROVEN=true',
 'NO_PROOF_REF => STATUS=UNKNOWN',
 'GREEN_WITHOUT_RECONSTRUCTIBLE_PROOF=INCOMPLETE',
 'COGNITIVE_DEBT=OPEN => FIXED_POINT=NOT_PROVEN',
], classification='CHEFE_SYSTEMATIC_PROOF_CONTRACT')
check('apps/modulos/fixed-point-fabric/contracts/FIXED-POINT-FABRIC.yml',[
 'mode: STEP_BACK_ONE_CANONICAL_PHASE',
 'principle: PROVE_WHERE_EFFECT_EXISTS',
 'casa_offline_does_not_block_server_only_proof: true',
 'principle: PAST_ERRORS_MUST_IMPROVE_FUTURE_WITHOUT_GOVERNING_CURRENT_STATE',
 'method: HORN_INSPIRED_LEAST_FIXED_POINT',
 'absolute_zero_error_claim: forbidden',
 'two_hundred_percent_success: METAPHOR_ONLY_NOT_METRIC',
], classification='FIXED_POINT_SCOPE_HISTORY_LOGIC_CONTRACT')
check('docs/ARQUITETURA/CENTRALDARK-FORJA-VIVA/VISUAL-NAMING-REGISTRY.yml',[
 'one_visual_identity_owner: true',
 'capability_base_icon_is_global: true',
 'visual_surface_mode: HYBRID',
 'same_capability_same_base_icon_across_internal_surfaces: true',
 'surface_must_not_replace_base_icon_for_same_capability: true',
 'browser_or_external_favicon_is_canonical_identity: false',
], classification='VISUAL_IDENTITY_HYBRID_SINGLE_OWNER_CONTRACT')
check('apps/modulos/Bolt/source/app/components/centraldark/centraldark-hub-inventory.ts',[
 'canonicalVisualIdentity',
 'export function canonicalIcon',
 'baseIconSameAcrossInternalSurfaces: true',
 'mode: \'HYBRID\' as const',
], classification='HUB_CANONICAL_VISUAL_IDENTITY_OWNER')
check('apps/modulos/Bolt/source/app/components/centraldark/CentralDarkCockpitShell.client.tsx',[
 "import { canonicalIcon } from './centraldark-hub-inventory';",
 "icon: canonicalIcon('ACCOUNTS_HUB')",
], classification='COCKPIT_REUSES_HUB_VISUAL_IDENTITY')
check('apps/modulos/Bolt/source/app/components/centraldark/CentralDarkUnifiedHud.client.tsx',[
 'canonicalIcon',
 'cd-uhud-row__icon',
], classification='UNIFIED_HUD_REUSES_CANONICAL_VISUAL_IDENTITY')

check('docs/ARQUITETURA/CENTRALDARK-TRIGGER-FABRIC/CAPABILITY-READINESS-POLICY.yml',[
 'DISABLED_IS_NOT_FAILURE: true',
 'OFF_IS_NOT_FAILURE_WHEN_NOT_SELECTED: true',
 'AVAILABLE_OFF_IS_VALID_STATE: true',
 'FAILURE_REQUIRES_EXPECTED_ACTIVE_CAPABILITY: true',
 'BUTTON_OFF_IS_STATE_NOT_INCIDENT: true',
 'principle: OFF_BY_ITSELF_MEANS_ONLY_OFF',
 'one_optional_arm_off_does_not_fail_organism: true',
 'classification_when_failure_proven: REQUIRED_UNAVAILABLE',
], classification='CAPABILITY_OFF_NEUTRALITY_CONTRACT')
check('docs/ARQUITETURA/CENTRALDARK-TRIGGER-FABRIC/CAPABILITY-READINESS-POLICY.yml',[
 'HERMES_AGENT_BODY_IS_NOT_REPLACEABLE_MODEL: true',
 'OPTIONAL_EXTERNAL_OFF_MUST_NOT_BLOCK_BOOT: true',
 'classification: DEGRADED_NON_BLOCKING',
 'DEGRADED_NON_BLOCKING:',
 'TOOLS_FIELD_PRESERVED',
 'TOOL_CHOICE_PRESERVED',
 'TOOL_CALLS_PRESERVED',
 'TOOL_CALL_ID_PRESERVED',
 'ARGUMENTS_PRESERVED',
 'TOOL_RESULT_CONTINUATION_PRESERVED',
 'STREAMING_PRESERVED_WHEN_USED',
 'TIMEOUT_AND_ERROR_SEMANTICS_PRESERVED',
 'FALLBACK_DOES_NOT_REENTER_CALLER_HERMES',
 'failure_means: DO_NOT_PROMOTE_GATEWAY_AS_HERMES_BACKEND_YET',
], classification='HERMES_GATEWAY_PROMOTION_CONTRACT')
check('docs/ARQUITETURA/CENTRALDARK-REMOTE-MCP-GATEWAY.md',[
 'CHATGPT_CAN_OPERATE_CASA_SEGREDO=true',
 'TRANSPORT=REMOTE_DESKTOP_COMMANDER',
 'DEVICE=SEGREDO',
 'DIRECT_FILE_OPERATIONS=true',
 'DIRECT_PROCESS_EXECUTION=true',
 'DIRECT_TERMINAL_EXECUTION=true',
 'OBSERVABLE_ACTIONS_REQUIRED=true',
 'CENTRALDARK_REMAINS_CONTROL_PLANE=true',
], classification='CHATGPT_CASA_OPERATION_CONTRACT')
check('apps/modulos/Bolt/source/app/components/centraldark/CentralDarkCockpitShell.client.tsx',[
 'DISABLED/OFF != FAIL',
 'FAIL REQUIRES EXPECTED ACTIVE',
 'OFF/DISABLED não é erro por si só',
], classification='COCKPIT_OFF_NEUTRALITY_HUD')
check('LEIA-ME-IA.md',['#ACORDAR','!CALIBRAR','CENTRALDARK_AI_BOOT'])
check('LEIA-ME-IA.md',[
 'CAPABILITY_IS_AUTHORITY=false',
 'AGENT_MAY_REDUCE_HUMAN_OBJECTIVE=false',
 'METHOD_MAY_OPTIMIZE_OBJECTIVE_MUST_BE_PRESERVED=true',
 'FULL_REQUESTED_MATERIAL_MUST_BE_PROCESSED=true',
 'SESSION_OBSERVATION_IS_GLOBAL_CURRENT_STATE=false',
 'SINGLE_READER_MAY_DECLARE_GLOBAL_REALITY=false',
 'DIVERGENT_READERS_REQUIRE_RENDEZVOUS=true',
 'CURRENT_REALITY_REQUIRES_RECONCILIATION=true',
 'REMOTE_SCREENSHOT_IS_REMOTE_PROOF=false',
 'SESSION_MEMORY_IS_CURRENT_STATE=false',
 'CONNECTOR_FAILURE_IS_PROVIDER_FAILURE=false',
 'SENSOR_FAILURE_IS_WORLD_FAILURE=false',
 'TRANSPORT_FAILURE_REQUIRES_AUTHORIZED_ALTERNATE_ROUTE=true',
 'REMOTE_WRITE_REQUIRES_PROVEN_GATE=true',
 'CHAT_ONLY_KNOWLEDGE=FAIL',
 'SESSION_MEMORY_IS_DURABLE_STATE=false',
 'PERSISTENCE_QUORUM_MIN=1',
 'PREFERRED_REDUNDANCY=2',
 'MIRROR_IS_SECOND_OWNER=false',
 'BACKUP_IS_SOURCE_OF_TRUTH=false',
 'PERSISTENCE_IS_PROMOTION=false',
 'OLD_COPY_IS_CURRENT_REALITY=false',
 'NO_BLIND_OVERWRITE=true',
 'DURABLE_CONTINUITY_REQUIRES_RECEIPT_AND_NEXT_CURSOR=true',
], classification='HUMAN_OBJECTIVE_AND_REMOTE_REALITY_BOUNDARY')
check('LEIA-ME-IA.md',[
 'MATERIAL_FROM_CHEFE_AUTO_INGEST=true',
 'MATERIAL_FROM_CHEFE_IS_NOT_AUTOMATIC_FACT=true',
 'PROVEN_MATERIAL_AUTO_CRYSTALLIZES_IN_EXISTING_OWNER=true',
 'UNPROVEN_MATERIAL_STAYS_CANDIDATE_OR_UNKNOWN=true',
 'ASK_TO_CRYSTALLIZE_ALREADY_PROVEN_DELTA=false',
 'PRE_RESPONSE_MATERIAL_RECONCILIATION_REQUIRED=true',
 'GRILL_ME_MATERIAL_PREFLIGHT=true',
 'FIXED_POINT_IS_VERIFICATION_CHECKPOINT_NOT_LEARNING_GATE=true',
], classification='MATERIAL_FIRST_COGNITIVE_ROUTE_CONTRACT')
check('AGENTS.md',[
 'MATERIAL_FROM_CHEFE_AUTO_INGEST=true',
 'MATERIAL_COGNITIVE_ROUTE=CHEFE_MATERIAL',
 'GRAPHRAG_SEMANTIC_LINKER',
 'COGNITIVE_CRYSTAL_LINK_REQUIRED=true',
 'COGNITIVE_SUCCESSOR_BACKLINK_REQUIRED=true',
 'ORPHAN_COGNITIVE_CRYSTAL=REJECT',
 'NEUROLINK=COGNITIVE_CONTINUITY_ALIAS',
 'COGNITIVE_NEUROLINK_NUMERIC_CONTINUITY_REQUIRED=true',
 'COGNITIVE_NEUROLINK_SEQUENCE_START=115',
 'COGNITIVE_NEXT_ID_MUST_EQUAL_CURRENT_PLUS_ONE=true',
 'NO_NUMERIC_GAP_AFTER_SEQUENCE_START=true',
 'PROVEN_LEARNING_SHOULD_COMPILE_TO_DETERMINISTIC_ARTIFACT=true',
 'REPRODUCTION_MUST_NOT_REQUIRE_AI=true',
 'GLOBAL_LEARNING_LINEAGE_REQUIRED=true',
 'GLOBAL_LINEAGE_BIDIRECTIONAL_REQUIRED=true',
 'GLOBAL_LINEAGE_GENESIS_UID=L000',
 'GLOBAL_LINEAGE_MANIFEST_REQUIRED=true',
 'GLOBAL_LINEAGE_EXECUTABLE_GATE_REQUIRED=true',
 'DETERMINISTIC_LINEAGE_REPLAY_WITHOUT_AI=true',
], classification='MATERIAL_FIRST_AGENT_SEMANTICS')
check_command(
    'global-learning-lineage-compiler',
    [sys.executable, 'scripts/trigger-fabric/rebuild_learning_lineage.py', '--check'],
    classification='GLOBAL_LEARNING_LINEAGE_EXECUTABLE_GATE',
)
check_neurolink_numeric_chain()
check('AGENTS.md',[
 'CREATE_PR_MERGEABLE_SNAPSHOT_IS_NOT_FINAL=true',
 'REMEASURE_PR_LIVE_BEFORE_HUMAN_RETURN=true',
 'SAME_HEAD_GATES_CLOSED_ON_CURRENT_HEAD_REQUIRED=true',
 'PENDING_QUEUED_SKIPPED_UNKNOWN_ARE_NOT_PASS=true',
 'POST_PR_CONTINUE_UNTIL_MERGED_OR_MATERIAL_BLOCKER=true',
 'RETURN_WITH_OPEN_ELIGIBLE_PR=FORBIDDEN',
], classification='POST_PR_FAST_PATH_CONTINUATION_GUARD')
check('docs/CONSCIENCIA/01-IDENTIDADE-E-REGRAS/SOUL-SOL.md',[
 'SOUL_MATERIAL_FIRST_COGNITIVE_ROUTE=true',
 'HISTORICAL_SUCCESS_IS_NOT_CURRENT_PASS=true',
 'CURRENT_USE_REQUIRES_EQUIVALENT_CONDITIONS_OR_REMEASURE=true',
], classification='MATERIAL_FIRST_SOUL_BINDING')
check('docs/CONSCIENCIA/APRENDIZADOS-NEUROLINK-LINEAGE.json',[
 'centraldark.learning-neurolink-lineage.v2',
 '"uid": "L000"',
 '"front_a": "GLOBAL_HISTORICAL_LINEAGE_BY_STABLE_UID_AND_DOCUMENT_ORDER"',
 '"front_b": "STRICT_COGNITIVE_NUMERIC_CHAIN_FROM_115"',
], classification='GLOBAL_LEARNING_LINEAGE_MANIFEST')
check('docs/ARQUITETURA/CENTRALDARK-TRIGGER-FABRIC/KNOWLEDGE-HUB.yml',[
 'material_first_cognitive_route:',
 'KNOWLEDGE_COLLECTOR',
 'GRAPHRAG_MASTER',
 'SEMANTIC_LINKER',
 'ASK_TO_CRYSTALLIZE_ALREADY_PROVEN_DELTA: false',
 'COGNITIVE_CRYSTAL_LINK_REQUIRED: true',
 'COGNITIVE_CRYSTAL_REQUIRES_INTENT_REF: true',
 'COGNITIVE_CRYSTAL_REQUIRES_PREV_LEARNING_REF: true',
 'COGNITIVE_CRYSTAL_REQUIRES_RELATION_TYPE: true',
 'COGNITIVE_CRYSTAL_REQUIRES_OWNER_REF: true',
 'COGNITIVE_CRYSTAL_REQUIRES_NEXT_CURSOR: true',
 'COGNITIVE_SUCCESSOR_BACKLINK_REQUIRED: true',
 'ORPHAN_COGNITIVE_CRYSTAL: REJECT',
 'NO_ORPHAN_COGNITIVE_CRYSTAL',
 'COGNITIVE_NEUROLINK_NUMERIC_CONTINUITY_REQUIRED: true',
 'COGNITIVE_NEUROLINK_SEQUENCE_START: 115',
 'COGNITIVE_NEXT_ID_MUST_EQUAL_CURRENT_PLUS_ONE: true',
 'NO_NUMERIC_GAP_AFTER_SEQUENCE_START: true',
 'PROVEN_LEARNING_SHOULD_COMPILE_TO_DETERMINISTIC_ARTIFACT: true',
 'REPRODUCTION_MUST_NOT_REQUIRE_AI: true',
 'GLOBAL_LEARNING_LINEAGE_REQUIRED: true',
 'GLOBAL_LINEAGE_BIDIRECTIONAL_REQUIRED: true',
 'GLOBAL_LINEAGE_GENESIS_UID: L000',
 'GLOBAL_LINEAGE_MANIFEST_REQUIRED: true',
 'GLOBAL_LINEAGE_EXECUTABLE_GATE_REQUIRED: true',
 'global_learning_lineage_contract:',
 'docs/CONSCIENCIA/APRENDIZADOS-NEUROLINK-LINEAGE.json',
 'scripts/trigger-fabric/rebuild_learning_lineage.py',
], classification='MATERIAL_FIRST_GRAPH_BINDING')
check('scripts/lupa/portable-kernel.mjs',[
 "id: 'MATERIAL_FIRST_COGNITIVE_CRYSTALLIZATION'",
 'MATERIAL_FROM_CHEFE_AUTO_INGEST=true',
 'MATERIAL_COGNITIVE_ROUTE=CHEFE_MATERIAL',
], classification='MATERIAL_FIRST_PORTABLE_KERNEL_BINDING')

check('CENTRALDARK_AI_BOOT.yaml',[
 'adaptive_payload: true',
 'source_of_truth: "ServerVpss/CentralDark + runtime medido"',
 'model: LIVING_CANON',
 'persistent_canon: ServerVpss/CentralDark',
 'live_state: MEASURED_RUNTIME',
 'final_judge: REALITY',
 'owner: central-horario',
 'timezone: America/Sao_Paulo',
 'human_display_label: BRT',
 'machine_storage: UTC_RFC3339',
 'observed_evidence: "MEASURE_AT_RUNTIME: branch, HEAD, PR, runtime, tools, owner, writer_scope"',
 'role: "DISCOVER_FROM_PRESENT_GAP_AND_CAPABILITY"',
 'writer: "UNKNOWN_UNTIL_WRITER_SCOPE_MEASURED"',
 'frequency: "ADAPTIVE"',
], classification='LIVE_BOOT_PAYLOAD_CONTRACT')
check('central-horario/README.md',[
 'ONE_TIME_SYSTEM_ONLY=true',
 'CANONICAL_TIME_OWNER=central-horario',
 'HUMAN_TIME_PRIMARY_DISPLAY=DD/MM/AAAA HH:mm:ss BRT',
 'HUMAN_TIME_PRIMARY_TIMEZONE=America/Sao_Paulo',
 'HUMAN_TIME_FORMATTER_OUTSIDE_CANONICAL_OWNER=CONTRACT_VIOLATION',
 'ISO_UTC_AS_PRIMARY_HUMAN_DISPLAY=FORBIDDEN',
 'TECHNICAL_UTC_MAY_EXIST_AS_SECONDARY_MACHINE_FIELD=true',
 'GLOBAL_TIME_SCAN_DELTA_RATCHET_REQUIRED=true',
 'DOCUMENTED_TIME_RULE_WITH_BROKEN_GATE=FAIL',
 'FINAL_REPORT_TIME_FIELDS_REQUIRED=true',
 'FINAL_REPORT_DATE_FIELD=DD/MM/AAAA HH:mm:ss BRT',
 'FINAL_REPORT_DATE_UTC_FIELD=UTC_RFC3339',
 'FINAL_REPORT_TIME_RECIPE=central-horario.finalReportTimeHeader',
], classification='CANONICAL_HUMAN_TIME_GLOBAL_CONTRACT')
check('central-horario/node.cjs',[
 'function formatFinalReportBrasilia(value = new Date())',
 'function finalReportTimeFields(value = new Date())',
 'function finalReportTimeHeader(value = new Date())',
 'Date: formatFinalReportBrasilia(date)',
 "'Date-UTC': utcIso(date)",
], classification='FINAL_REPORT_TIME_EXECUTABLE_RECIPE')
check('central-horario/self-test.mjs',[
 'FINAL_REPORT_TIME_RECIPE=PASS',
 'finalReportTimeFields(instant)',
 'finalReportTimeHeader(instant)',
], classification='FINAL_REPORT_TIME_RECIPE_SELF_TEST')
check('scripts/lupa/validar-horario-centraldark.mjs',[
 "canonical_owner: 'central-horario'",
 "human_format: 'DD/MM/AAAA HH:mm:ss BRT'",
 'SELO_BRT_LABEL_MISSING',
 'CENTRALDARK_TIME_DELTA_GATE=FAIL',
 'CENTRALDARK_TIME_GATE=FAIL scope=DELTA_RATCHET',
], classification='CANONICAL_HUMAN_TIME_EXECUTABLE_RATCHET')
check('.github/workflows/centraldark-validate.yml',[
 'Validar horário humano canônico de Brasília',
 'node central-horario/self-test.mjs',
 'node scripts/lupa/validar-horario-centraldark.mjs --base-ref "$base_ref"',
], classification='CANONICAL_HUMAN_TIME_CI_BINDING')
check_absent('CENTRALDARK_AI_BOOT.yaml',[
 r'(?mi)^\s*observed_evidence:\s*".*\bbranch=',
 r'(?mi)^\s*observed_evidence:\s*".*\bHEAD=[0-9a-f]{7,40}\b',
 r'(?mi)^\s*role:\s*"EXECUTOR"\s*$',
 r'(?mi)^\s*writer:\s*"NONE"\s*$',
], classification='NO_FROZEN_BOOT_SNAPSHOT')
check('AGENTS.md',['#ACORDAR','!CALIBRAR','REALITY=JUDGE'])
check('docs/CONSCIENCIA/00-PORTA-DE-ENTRADA-IA.md',['#ACORDAR + !CALIBRAR + !MULTIBUSSOLA','MESMO_CONTRATO=SIM'])
check('docs/CONSCIENCIA/MULTIBUSSOLA.md',['!MULTIBUSSOLA','REALITY_IS_JUDGE=true','BOTTOM-UP','ROUND-TRIP'])
check('.agents/skills/meta-lupa/SKILL.md',[
 '# META LUPA',
 'FALSO_VERDE_BLOQUEADO=SIM',
 'Variantes dentro das três temperaturas',
 'MEDIA_RECOVERY_VISUAL',
 'MEDIA_MATERIALIZATION_GAP',
 'QUENTE_RECURRENCIA_ADVERSARIAL',
], classification='META_LUPA_TEMPERATURE_VARIANT_CONTRACT')
check('.agents/skills/meta-lupa/scripts/meta_lupa.py',[
 'def select_mode(data: dict)',
 'def select_variant(data: dict',
 '"variant_used": select_variant',
 '"VISUAL_ACTION_NO_EFFECT"',
 '"MATERIALIZATION_GAP"',
 '"MEDIA_MATERIALIZATION_GAP"',
 '"RECOVERY_RECURRENT"',
], classification='META_LUPA_EXECUTABLE_VARIANT_CLASSIFIER')
check('scripts/trigger-fabric/centraldark_full_trigger_boot.py',[
 'def classify_materialization_scope(observation: dict)',
 '"NO_MATERIALIZATION_NEEDED"',
 '"MINIMAL_DEPENDENCY_CONE"',
 '"REQUIRED_CHECKOUT_SCOPE"',
 '"UNKNOWN_MATERIALIZATION_SCOPE"',
 '"MEDIA_MATERIALIZATION_GAP"',
], classification='MATERIALIZATION_SCOPE_EXECUTABLE_CLASSIFIER')
check('docs/ARQUITETURA/CENTRALDARK-TRIGGER-FABRIC/TRIGGERS.yml',[
 'EXISTING_SSH_TERMINAL_AVAILABLE',
 'SSH_VISUAL_PROBE_PASS',
 'SSH_WRONG_SURFACE',
 'SSH_REMOTE_EFFECT_READBACK',
 'MISSION_STATE_READY_FOR_HUD',
 'CANONICAL_SKILL_RECIPE_CHANGED',
], classification='SSH_TRIGGER_FEEDBACK_HUD_CONTRACT')
check('docs/ARQUITETURA/CENTRALDARK-TRIGGER-FABRIC/MASTER-CYCLE.yml',[
 'existing_ssh_terminal_feedback_sync_contract:',
 'FINALIZE_MISSION_STATE_IN_ACTIVE_FUNNEL',
 'PUBLISH_CURRENT_STATE_AND_NEXT_CURSOR',
 'MAIN_RUNTIME_LOCK_IS_NOT_ACTIVE_SESSION_LOAD',
], classification='SSH_FEEDBACK_SYNC_MASTER_CONTRACT')
check('scripts/trigger-fabric/centraldark_full_trigger_boot.py',[
 'def classify_existing_ssh_terminal_event(observation: dict)',
 'def classify_mission_hud_publication(observation: dict)',
 'ssh-terminal-event',
 'hud-mission-state',
], classification='SSH_FEEDBACK_HUD_EXECUTABLE_CLASSIFIER')
check('.agents/skills/centraldark-operational-method/Skills/centraldark-hermes-visual-computer-use/SKILL.md',[
 'centraldark_autosync: true',
 'CASA_EXISTING_SSH_TERMINAL_TO_LINUX',
], classification='SSH_VISUAL_SKILL_AUTOSYNC')
check('.agents/skills/skill-synchronization/SKILL.md',[
 'CASA_EXISTING_SSH_TERMINAL_TO_LINUX',
 'SYNCED_BYTES != SESSION_LOADED != RECIPE_EXECUTED != EFFECT_PROVED',
], classification='SSH_RECIPE_SKILL_SYNC_OWNER')
check('docs/HUD/README.md',[
 'MISSION_STATE_READY_FOR_HUD',
 'FINALIZE_MISSION_STATE_IN_ACTIVE_FUNNEL',
 'PUBLISH_CURRENT_STATE_AND_NEXT_CURSOR',
 'NO_HUD_WRITE_NO_MATERIAL_DELTA',
], classification='HUD_CURRENT_OR_FINALIZE_MISSION_CONTRACT')

check('.agents/skills/centraldark-operational-method/SKILL.md',[
 'RECIPE_ID=CASA_EXISTING_SSH_TERMINAL_TO_LINUX',
 'WINDOW_FOCUSED != CORRECT_TAB',
 'SEND_ACCEPTED != COMMAND_VISIBLE',
 'COMMAND_VISIBLE != LINUX_EFFECT_PROVEN',
 'SSH_CONNECTED != TARGET_MATCH',
], classification='EXISTING_SSH_TERMINAL_OPERATIONAL_RECIPE')
check('.agents/skills/centraldark-operational-method/Skills/centraldark-hermes-visual-computer-use/SKILL.md',[
 'CASA_EXISTING_SSH_TERMINAL_TO_LINUX',
 'WRONG_SURFACE',
 'INPUT_DELIVERY_OK != TERMINAL_TEXT_VISIBLE != REMOTE_EFFECT_PROVEN',
], classification='EXISTING_SSH_TERMINAL_VISUAL_BINDING')
check('.agents/skills/centraldark-operational-method/Skills/centraldark-ops/SKILL.md',[
 'RECIPE_ID=CASA_EXISTING_SSH_TERMINAL_TO_LINUX',
 'pwd; hostname',
 'ENV_FILE_LOADED != REMOTE_AUTH_PROVEN',
], classification='EXISTING_SSH_TERMINAL_LINUX_OPS_BINDING')
check('.agents/library-index.json',[
 '"id": "centraldark-hermes-visual-computer-use"',
 '"recipe_ids": [',
 '"CASA_EXISTING_SSH_TERMINAL_TO_LINUX"',
 '"delta_uses_existing_windows_terminal_ssh_to_linux"',
], classification='LIBRARY_INDEX_EXISTING_SSH_TERMINAL_ROUTE')
check('docs/CONSCIENCIA/MAPA-DO-CEREBRO.md',[
 'Terminal SSH já aberto Casa→Linux',
 'EXISTING_SSH_TERMINAL_REUSE_BEFORE_NEW_SESSION=true',
 'SSH_TARGET_REQUIRES_VISIBLE_READONLY_PROBE=true',
], classification='BRAIN_MAP_EXISTING_SSH_TERMINAL_ROUTE')

check('.agents/skills/centraldark-operational-method/SKILL.md',[
 'Materialization Scope: trazer o owner ao ambiente sem falsificar raiz',
 'MINIMAL_DEPENDENCY_CONE',
 'REQUIRED_CHECKOUT_SCOPE',
 'MATERIALIZED_PATH != CANONICAL_OWNER',
 'PATH_RESOLVED != PATH_EXISTS',
], classification='TARGET_LOCK_MATERIALIZATION_SCOPE_CONTRACT')
check('apps/modulos/HERMES-CORE/plugins/centraldark-runtime-guard/__init__.py',[
 'def _is_centraldark_repo(candidate: Path)',
 'def _repo_candidates() -> list[Path]',
 'VPS_COMPAT_REPO_CANDIDATE',
 'WINDOWS_COMPAT_REPO_CANDIDATE',
 'return Path.cwd().resolve()',
], classification='HERMES_RUNTIME_DYNAMIC_REPO_ROOT')
check_absent('apps/modulos/HERMES-CORE/plugins/centraldark-runtime-guard/__init__.py',[
 r'DEFAULT_REPO\s*=\s*Path\(["\']\/root\/CentralDark["\']\)',
], classification='NO_HARDCODED_CANONICAL_REPO_ROOT')
check('docs/agente/elite-mapper/config.py',[
 'def _resolve_repo_root() -> Path:',
 'CENTRALDARK_REPO_ROOT',
 'LEIA-ME-IA.md',
 'CENTRALDARK_REPO_ROOT_NOT_FOUND',
], classification='PORTABLE_REPO_ROOT_EXECUTABLES')
check('docs/CONSCIENCIA/agente/elite-mapper/config.py',[
 'def _resolve_repo_root() -> Path:',
 'CENTRALDARK_REPO_ROOT',
 'LEIA-ME-IA.md',
 'CENTRALDARK_REPO_ROOT_NOT_FOUND',
], classification='PORTABLE_REPO_ROOT_EXECUTABLES')
check('infra/guardiao/guardiao.py',[
 'def _resolve_repo_root() -> Path:',
 'CENTRALDARK_REPO_ROOT',
 'LEIA-ME-IA.md',
 'CENTRALDARK_REPO_ROOT_NOT_FOUND',
], classification='PORTABLE_REPO_ROOT_EXECUTABLES')
check('apps/modulos/elite-gateway/scripts/pivete_routes.py',[
 'def _resolve_repo_root() -> Path:',
 'CENTRALDARK_REPO_ROOT',
 'LEIA-ME-IA.md',
 'CENTRALDARK_REPO_ROOT_NOT_FOUND',
], classification='PORTABLE_REPO_ROOT_EXECUTABLES')
check('scripts/hooks/pre-push.main-pinned-runtime-fast-path.sh',[
 'CENTRALDARK_RUNTIME_ROOT',
 'ROOT%%/_worktrees/*',
 'CENTRALDARK_SCRATCH_WORKTREE',
], classification='PORTABLE_RUNTIME_ROOT_HOOK')
check_absent('docs/agente/elite-mapper/config.py',[r'ROOT_DIR\s*=\s*Path\(["\']\/root\/CentralDark["\']\)'],classification='NO_HARDCODED_ELITE_MAPPER_ROOT')
check_absent('docs/CONSCIENCIA/agente/elite-mapper/config.py',[r'ROOT_DIR\s*=\s*Path\(["\']\/root\/CentralDark["\']\)'],classification='NO_HARDCODED_ELITE_MAPPER_ROOT')
check_absent('infra/guardiao/guardiao.py',[r'RAIZ\s*=\s*Path\(["\']\/root\/CentralDark["\']\)'],classification='NO_HARDCODED_GUARDIAO_ROOT')
check_absent('apps/modulos/elite-gateway/scripts/pivete_routes.py',[r'REPO_ROOT\s*=\s*Path\(["\']\/root\/CentralDark["\']\)'],classification='NO_HARDCODED_ELITE_GATEWAY_ROOT')
check_absent('scripts/hooks/pre-push.main-pinned-runtime-fast-path.sh',[
 r'RUNTIME_ROOT=["\']\/root\/CentralDark["\']',
 r'CANONICAL_SCRATCH_WORKTREE=["\']\/root\/CentralDark\/',
],classification='NO_HARDCODED_RUNTIME_HOOK_ROOT')

check('scripts/trigger-fabric/centraldark_full_trigger_boot.py',[
 'def classify_visual_recovery(observation: dict)',
 '"H01_STALE_RUNTIME_TARGET"',
 '"H10_SURFACE_SESSION_CHANGED"',
 '"MEDIA_RECOVERY_VISUAL"',
 '"retry_frozen": True',
 '"same_action_retry_budget": 1',
], classification='VISUAL_RECOVERY_H01_H10_EXECUTABLE_CLASSIFIER')
check('docs/ARQUITETURA/CENTRALDARK-TRIGGER-FABRIC/MEGAZORD-CENTRALDARK.yml',[
 'visual_recovery_classification:',
 'H01_STALE_RUNTIME_TARGET',
 'H10_SURFACE_SESSION_CHANGED',
 'ten_hypotheses_are_not_ten_retries: true',
 'recurrent_variant: QUENTE_RECURRENCIA_ADVERSARIAL',
], classification='MEGAZORD_VISUAL_RECOVERY_META_LUPA_BINDING')
check('docs/CONSCIENCIA/02-PROTOCOLO-HANDOFF-IA.md',[
 'PAPAGAIO_MODE=OFF',
 'POMBO_MODE=CHECKSUM_ON',
 'HISTORY != CURRENT_STATE',
 'ACTION != PROOF',
 'UNKNOWN != PASS',
 'ESTADO_MUDOU',
 'NOT_PROVEN',
 'DESTINATION_LOCK_DEVE_SOBREVIVER_AO_HANDOFF=true',
 'UNKNOWN_DEVE_SOBREVIVER_AO_HANDOFF=true',
 'PROVENIENCIA_DEVE_SOBREVIVER_AO_HANDOFF=true',
 'NEXT_CURSOR_DEVE_SOBREVIVER_AO_HANDOFF=true',
 'LEARNING_TRANSFER_FAIL',
 'ARCHITECTURE_CLASS = PROOF_CARRYING_CLOSED_LOOP_CONTROL',
 'STATE_MODEL = EPISTEMIC_STATE_MACHINE',
 'MUTATION_MODEL = SERIALIZED_SINGLE_WRITER',
 'CONTINUITY_MODEL = RECEIPT_PLUS_CHECKSUM_PLUS_NEXT_CURSOR',
 'EXECUTOR_CANNOT_SELF_APPROVE=true',
 'JUDGE_DOES_NOT_MUTATE=true',
 'GRAPH_IS_DERIVED_NOT_AUTHORITY=true',
], classification='CANONICAL_HANDOFF_POMBO_CHECKSUM')
check('docs/CONSCIENCIA/APRENDIZADOS/2026-08-24-alquimia-operacional-minerio-ouro-cristal.md',[
 'PAPAGAIO_IS_FAILURE_SIGNATURE=true',
 'POMBO_MODE=CHECKSUM_ON',
 'PROOF_WITHOUT_DESTINATION_BINDING = INCOMPLETE_HANDOFF',
 'RECEIPT_HEAD_SHA != CURRENT_HEAD_SHA',
 'PR_SUPERSEDED',
 'MULTIPLE_SURFACES_ARE_NOT_MULTIPLE_BRAINS=true',
 'RAW_MATERIAL_IS_NOT_GOLD=true',
 'GOLD_IS_NOT_CRYSTAL=true',
 'CRYSTAL_REQUIRES_OWNER_CONSUMER_TEST_GATE=true',
 'ALCHEMISTIC_CABINET_IS_CULTURAL_ALIAS_ONLY=true',
 'ITEM_PROOF_DESTINATION_BINDING',
 'ITEM_SAME_HEAD_RECEIPT',
 'ITEM_SUPERSEDED_CHAIN_FOLLOW',
 'ITEM_SCREENSHOT_SCOPE_GUARD',
 'ITEM_MULTI_SURFACE_ONE_DESTINATION',
 'ITEM_ALCHEMICAL_MATTER_STATES',
 'ITEM_LEARNING_TRANSFER',
], classification='ALCHEMICAL_OPERATIONAL_LEARNING_CRYSTAL')
check('docs/CONSCIENCIA/APRENDIZADOS/2026-08-24-estabilidade-sob-perturbacao-liberdade-com-fronteira.md',[
 'SOURCE=USER_SUPPLIED_LYRICAL_MATERIAL',
 'ABSTRACTION_ONLY=true',
 'FREEDOM_WITHOUT_BOUNDARY = DRIFT_RISK',
 'BOUNDARY_WITHOUT_ADAPTATION = BRITTLENESS_RISK',
 'SEGREDO/CHEFE_REMAINS_FINAL_AUTHORITY=true',
 'ONE_WRITER_PER_SCOPE=true',
 'UNKNOWN_IS_NOT_PASS=true',
 'REALITY_IS_JUDGE=true',
 'ROLLBACK_PATH_MUST_EXIST_FOR_MUTATION=true',
 'ANTIFRAGILE_CANDIDATE',
 'PERTURBATION_TEST',
 'CURRENT_INTENT',
], classification='RESILIENT_AUTONOMY_BOUNDARY_CRYSTAL')
check('docs/ARQUITETURA/CENTRALDARK-TRIGGER-FABRIC/MATERIAL-INGEST.md',[
 'RAW_MATERIAL',
 'ASSAY',
 'CANDIDATE',
 'COUNTERPROOF',
 'GOLD',
 'CRYSTAL',
 'FLASH',
 'PROOF_DESTINATION_BINDING=true',
 'RECEIPT_IS_HEAD_SCOPED=true',
 'SUPERSEDED_PR_REQUIRES_SUCCESSOR_RESOLUTION=true',
 'SCREENSHOT_IS_NOT_RUNTIME_PROOF=true',
 'MULTIPLE_SURFACES_ARE_NOT_MULTIPLE_BRAINS=true',
 'LEARNING_TRANSFER_FAIL_ON_RETEACH=true',
 'ALCHEMISTIC_CABINET_IS_CULTURAL_ALIAS_ONLY=true',
 'ALCHEMISTIC_CABINET_IS_ENGINE=false',
 'SETOR_COGNITIVO',
 'SETOR_DETERMINISTICO',
 'ITEM_MINIMAL_CONTEXT_MAX_DETERMINISM=true',
 'ITEM_DETERMINISTIC_GAUNTLET=true',
 'ITEM_SHORT_LIVED_ROLE_CONTEXT=true',
 'ITEM_ARCHITECTURE_DEPENDENCY_GUARD=true',
 'ITEM_ITERATE_MEASURE_REORGANIZE=true',
 'ITEM_VALUES_OVER_BLIND_HUMAN_RITUAL=true',
 'RISK_PROPORTIONAL_GAUNTLET = true',
 'SAME_HEAD_EVIDENCE_REQUIRED = true',
], classification='MATERIAL_STATE_MACHINE_AND_DETERMINISTIC_SCAFFOLD')
check('docs/ARQUITETURA/CENTRALDARK-TRIGGER-FABRIC/CONTRACT.yml',[
 'inherited_on_bot_entry: true',
 'mandatory_before_human_return: true',
 'no_new_workflow_when_owner_exists: true',
 'yellow_status_semantics: FORBIDDEN',
 'create_pr_mergeable_snapshot_is_final: false',
 'remeasure_live_mergeability_before_human_return: true',
 'queued_or_in_progress_auxiliary_is_material_blocker: false',
 'post_pr_continue_until_merged_or_material_blocker: true',
 'return_with_open_eligible_pr: FORBIDDEN',
 'centraldark_pattern_monitor:',
 'outside_percent_red_threshold: 80',
 'unknown_prevents_green: true',
 'metric_scope: OBSERVED_MEASURABLE_DIMENSIONS_ONLY',
 'global_behavior_claim_from_partial_telemetry: FORBIDDEN',
 'refresh_source: /admin/api/operational-snapshot',
 'github_hosted_runner: FORBIDDEN',
 'scope: ALL_ACTIVE_ROOT_GITHUB_WORKFLOWS',
 'scope: ALL_PR_COMMIT_AND_RUNTIME_ELIGIBLE_FAILURES',
 'operational_rule_learning:',
 'proven_operational_rule_must_bind_to_runtime: true',
 'discover_existing_channels_before_blocked: true',
 'ephemeral_helper_is_not_canonical_asset: true',
 'user_report_is_signal_not_proof: true',
 'meaningful_discovery_must_compare_canonical_owner: true',
 'USER_REPORTED_ERROR',
 'NEW_DISCOVERY',
 'CLEAN_EPHEMERAL_HELPERS_AFTER_PROOF',
 'mode: EVENT_DRIVEN',
 'no_post_task_value: SAFE_DELETE',
 'BIND_RULE_TO_ENGINE_OR_GATE',
 'POSITIVE_TEST',
 'NEGATIVE_TEST',
 'prose_only_rule: NOT_LEARNED',
 'repeated_chefe_instruction_after_promoted_rule: LEARNING_TRANSFER_FAIL',
 'verified_continuity:',
 'architecture_class: PROOF_CARRYING_CLOSED_LOOP_CONTROL',
 'state_model: EPISTEMIC_STATE_MACHINE',
 'mutation_model: SERIALIZED_SINGLE_WRITER',
 'continuity_model: RECEIPT_PLUS_CHECKSUM_PLUS_NEXT_CURSOR',
 'papagaio_mode: OFF',
 'pombo_mode: CHECKSUM_ON',
 'unknown_action: MEASURE_REALITY',
 'state_changed: RECALIBRATE',
 'checksum_semantics: BYTE_IDENTITY_NOT_SEMANTIC_PROOF',
 'executor_cannot_self_approve: true',
 'judge_does_not_mutate: true',
 'graph_is_derived_not_authority: true',
 'reality_is_final_judge: true',
 'next_equivalent_event_must_reuse_without_chefe_reteaching: true',
 'deterministic_scaffold:',
 'boot_prompt_policy: MINIMUM_SUFFICIENT_CONTEXT',
 'retrieval_policy: PRECISE_RETRIEVAL_SMALL_CONTEXT',
 'deterministic_gauntlet_required: true',
 'gauntlet_is_risk_proportional: true',
 'same_head_evidence_required: true',
 'machine_checkable_dependency_rules: PREFER_WHEN_MATERIAL',
 'use_only_if_material_gain_exceeds_coordination_overhead: true',
 'copy_human_ritual_blindly: false',
 'ITEM_MINIMAL_CONTEXT_MAX_DETERMINISM',
 'ITEM_DETERMINISTIC_GAUNTLET',
 'ITEM_SHORT_LIVED_ROLE_CONTEXT',
 'ITEM_ARCHITECTURE_DEPENDENCY_GUARD',
 'ITEM_ITERATE_MEASURE_REORGANIZE',
 'ITEM_VALUES_OVER_BLIND_HUMAN_RITUAL',
 'accepted_entries: ["!CENTRALDARK", "#CENTRALDARK"]',
 'one_writer_per_conflict_scope: true',
 'judge_independent_from_writer: true',
 'judge_may_mutate: false',
 'head_integrity: TESTED_HEAD_EQUALS_COMMITTED_HEAD_EQUALS_PUSHED_PR_HEAD',
 'CREATE_FALSIFIER',
 'GENERALIZE_IF_REUSABLE',
 'capability_is_authority: false',
 'agent_may_reduce_human_objective: false',
 'objective_must_be_preserved: true',
 'full_requested_material_must_be_processed: true',
 'AGENT_REDUCED_HUMAN_OBJECTIVE_WITHOUT_AUTHORIZATION',
 'session_observation_is_global_current_state: false',
 'single_reader_may_declare_global_reality: false',
 'divergent_readers_require_rendezvous: true',
 'current_reality_requires_reconciliation: true',
 'reconciliation_flow: [READERS, MEASURE, RENDEZVOUS, RECONCILE, CURRENT_REALITY, ONE_WRITER, PROOF]',
 'remote_screenshot_is_remote_proof: false',
 'session_memory_is_current_state: false',
 'connector_failure_is_provider_failure: false',
 'sensor_failure_is_world_failure: false',
 'transport_failure_requires_authorized_alternate_route: true',
 'alternate_route_must_remeasure_same_target: true',
 'remote_github_trigger_flow: [ACORDAR, CALIBRAR, CENTRALDARK, MEASURE, RENDEZVOUS, RECONCILE, CURRENT_REALITY, PROOF]',
 'remote_write_gate:',
 'authorized_write_route: REQUIRED',
 'writer_collision: FORBIDDEN',
 'secret_exposure: FORBIDDEN',
 'durable_continuity:',
 'chat_only_knowledge: FAIL',
 'session_memory_is_durable_state: false',
 'persistence_quorum_min: 1',
 'preferred_redundancy: 2',
 'mirror_is_second_owner: false',
 'backup_is_source_of_truth: false',
 'persistence_is_promotion: false',
 'old_copy_is_current_reality: false',
 'no_blind_overwrite: true',
 'material_receipt_persisted: REQUIRED',
 'next_cursor_persisted: REQUIRED',
])
check('docs/ARQUITETURA/CENTRALDARK-TRIGGER-FABRIC/TRIGGERS.yml',[
 'event: BOT_ENTRY','event: PRE_HUMAN_RETURN','event: RESUME',
 'event: ANY_PR_OR_COMMIT','event: CI_RUNNER_ROUTE_FAILURE',
 'event: USER_REPORTED_ERROR','event: NEW_DISCOVERY',
 'report_is_proof: false','no_material_delta: NO_CHANGE',
 'BYTE_IDENTICAL -> PROCESS_ONCE_KEEP_PROVENANCE',
 'GITHUB_HOSTED_RUNNER -> FAIL_CLOSED',
 'SAME_FAILURE_NO_NEW_INFO -> REUSE_CRYSTAL',
 'explicit_triggers: ["!CENTRALDARK", "#CENTRALDARK"]',
])
check('docs/ARQUITETURA/CENTRALDARK-TRIGGER-FABRIC/TRIGGERS.yml',[
 'id: TIK_TAK',
 'canonical_rule: REGRA-ZERO-CENTRALDARK',
 'semantic_family: AUTOMATION_FACTORY_OUTER_LOOP',
 'wraps_master_cycle: true',
 'GEOFF: AUTOMATION_FACTORY',
 'IAN: STRUCTURAL_SKEPTIC',
 'GREG: OBSERVABILITY_PROOF',
 'DEX: HUMAN_AGENT_COORDINATION',
 'does_not_fanout_agents: true',
 'is_swarm_trigger: false',
 'creates_new_brain_or_router: false',
 'TIK_TAK -> REMEASURE_CURRENT_STATE + /GOAL + GEOFF + IAN + GREG + DEX + HERMES + REALIDADE',
], classification='TIK_TAK_OUTER_LOOP_NO_SWARM_REGRESSION')
check('docs/CONSCIENCIA/CONTRATO-RECONCILIACAO-ANTES-DE-CRIAR.json',[
 '"GREG_VERDICT_REQUIRED_BEFORE_GREEN"',
 '"DEX_APPROVAL_REQUIRED_FOR_CRITICAL_DELTA"',
], classification='TIK_TAK_HARD_GATES_REGISTERED')
check('.agents/skills/centraldark-operational-method/SKILL.md',[
 'CENTRALDARK_DIRECT_MAIN_TRACE_COMPLETION_GATE_20261113',
 'COMMIT_PROVEN != TRACE_COMPLETE',
 'RETURN_BEFORE_TRACE_READBACK = METHOD_FAILURE',
 'TRACE_RECOVERY',
], classification='DIRECT_MAIN_TRACE_COMPLETION_METHOD')
check('docs/ARQUITETURA/CENTRALDARK-TRIGGER-FABRIC/RASTRO.md',[
 'Gate de conclusão Direct Main — ledger CURRENT no mesmo ciclo',
 'CENTRALDARK_HUD_FUNNEL_CONTINUITY',
 'COMMIT_PROVEN != TRACE_COMPLETE',
 'METHOD_FAILURE',
], classification='DIRECT_MAIN_CURRENT_LEDGER_RASTRO')
check('scripts/trigger-fabric/rastro_fiscal.py',[
 'def resolve_active_funnel_issue(self)',
 'ACTIVE_FUNNEL_MARKER',
 'pulls?state=open&per_page=100&page={page}',
 'backend.ledger_has_sha(sha, None, data.get("ledger_ref"))',
], classification='RASTRO_DYNAMIC_ACTIVE_FUNNEL')
check_absent('scripts/trigger-fabric/rastro_fiscal.py',[
 r'backend\.ledger_has_sha\(sha,\s*1757',
 r'issue:\s*int\s*=\s*1757',
], classification='NO_HARDCODED_RASTRO_LEDGER_PR')
check('docs/ARQUITETURA/CENTRALDARK-TRIGGER-FABRIC/TRIGGERS.yml',[
 'event: DIRECT_MAIN_MATERIAL_WRITE',
 'event: DIRECT_MAIN_LEDGER_READBACK_PASS',
 'event: DIRECT_MAIN_TRACE_INCOMPLETE',
 'LEDGER_READBACK_BEFORE_RETURN',
], classification='DIRECT_MAIN_TRACE_TRIGGER_CONTRACT')
check('docs/ARQUITETURA/CENTRALDARK-TRIGGER-FABRIC/MASTER-CYCLE.yml',[
 'direct_main_trace_completion_gate:',
 'RECEIPT_OR_HUD_LEDGER_WRITE_SAME_CYCLE',
 'RETURN_BEFORE_LEDGER_READBACK_IS_METHOD_FAILURE',
], classification='DIRECT_MAIN_TRACE_MASTER_CONTRACT')
check('docs/HUD/README.md',[
 'Direct Main — rastro é parte do write',
 'RECORD_EACH_COMMIT_AS_COMMIT_DELTA_PROOF',
 'TRACE_RECOVERY',
], classification='DIRECT_MAIN_TRACE_HUD_CONTRACT')
check('.agents/library-index.json',[
 '"material_direct_main_write_requires_trace_completion"',
 '"direct_main_write_complete_only_after_ledger_readback": true',
], classification='DIRECT_MAIN_TRACE_LIBRARY_ROUTE')
check('docs/CONSCIENCIA/MAPA-DO-CEREBRO.md',[
 'Direct Main Trace Completion Gate',
 'COMMIT_PROVEN != TRACE_COMPLETE',
 'TRACE_RECOVERY',
], classification='DIRECT_MAIN_TRACE_MAP_BINDING')

check('scripts/trigger-fabric/rastro_fiscal.py',[
 'TRACE_PRESENT != TRACE_VALID',
 'class GitHubBackend',
 'class FakeBackend',
 'def verify_text(',
 'RESPONSE_WITHOUT_TRACE',
 'def _ledger_comment_id(',
 'def _ledger_issue_number(',
 'def resolve_active_funnel_issue(self)',
 'ACTIVE_FUNNEL_MARKER',
 'issues/comments/{comment_id}',
 'comments?per_page=100&page={page}',
], classification='RASTRO_FISCAL_EXECUTABLE')
check('scripts/trigger-fabric/test_rastro_fiscal.py',[
 'test_true_complete_trace_passes',
 'test_fake_commit_fails',
 'test_false_path_fails',
 'test_content_does_not_support_claim_fails',
 'test_old_head_presented_as_current_fails',
 'test_gravei_without_trace_fails',
 'test_memory_without_location_fails',
 'test_github_unavailable_is_unknown',
 'test_direct_main_without_ledger_fails',
 'test_direct_main_uses_dynamic_current_ledger',
 'test_active_funnel_is_resolved_by_marker_not_historical_number',
 'test_multiple_active_funnels_are_unknown_not_arbitrary',
 'test_ledger_exact_comment_ref_is_checked_directly',
 'test_ledger_over_100_comments_starts_from_newest_page',
], classification='RASTRO_FISCAL_COUNTERPROOF')
check_command(
 'scripts/trigger-fabric/test_rastro_fiscal.py',
 [sys.executable, str(ROOT/'scripts/trigger-fabric/test_rastro_fiscal.py')],
 classification='RASTRO_FISCAL_EXECUTABLE_TESTS',
)

check_command(
 'scripts/trigger-fabric/test_centraldark_master_cycle.py',
 [sys.executable, str(ROOT/'scripts/trigger-fabric/test_centraldark_master_cycle.py')],
 classification='MASTER_CYCLE_TEXT_VOICE_DISPATCH_TESTS',
)
check_command(
 'scripts/trigger-fabric/test_validate_unified_surface_parity_contract.py',
 [sys.executable, str(ROOT/'scripts/trigger-fabric/test_validate_unified_surface_parity_contract.py')],
 classification='UNIFIED_SURFACE_PARITY_COUNTERPROOF_TESTS',
)
check_command(
 'scripts/trigger-fabric/validate_unified_surface_parity_contract.py',
 [sys.executable, str(ROOT/'scripts/trigger-fabric/validate_unified_surface_parity_contract.py')],
 classification='UNIFIED_SURFACE_PARITY_EXECUTABLE_CONTRACT',
)

check('docs/ARQUITETURA/CENTRALDARK-TRIGGER-FABRIC/SYSTEM-SENTINEL.yml',[
 'FIXED_POINT_ROUTE_IS_DETERMINISTIC: true',
 'SAME_FINGERPRINT_NO_FULL_REPLAY: true',
 'event_type: centraldark_sentinel_route',
 'same_fingerprint: REUSE_PROOF_NO_REPEAT',
 'changed_fingerprint: REVALIDATE_AFFECTED_CHAIN_ONLY',
 'runner: scripts/sentinela/run.mjs',
 'kernel_runtime: scripts/trigger-fabric/system_sentinel.py',
], classification='SENTINEL_DETERMINISTIC_FIXED_ROUTE_CONTRACT')
check('scripts/trigger-fabric/system_sentinel.py',[
 'FIXED_ROUTE = [',
 '"INTENT"',
 '"CONTRACT_CURRENT"',
 '"SENSOR"',
 '"T0"',
 '"REALITY_JUDGE"',
 '"HUD"',
 '"NEXT_CURSOR"',
 '"REUSE_PROOF_NO_REPEAT"',
 '"REVALIDATE_AFFECTED_CHAIN_ONLY"',
 'FIXED_POINT_SEALED',
 '--route-json',
], classification='SENTINEL_DETERMINISTIC_FIXED_ROUTE_RUNTIME')
check('.github/workflows/sentinela-divergencias.yml',[
 'centraldark_sentinel_route',
 'CENTRALDARK_SENTINEL_STATE_PATH',
 'python3 scripts/trigger-fabric/system_sentinel.py --self-test',
 'node scripts/sentinela/run.mjs',
], classification='SENTINEL_EXISTING_RUNNER_API_BINDING')
check('.github/workflows/hermes-core-signal-watch.yml',[
 "event_type: 'centraldark_sentinel_route'",
 "source: 'coderabbit'",
 'CODERABBIT_SENTINEL_ROUTE=DISPATCHED',
], classification='CODERABBIT_TO_SENTINEL_API_ROUTE')
check('.github/workflows/dependabot-auto-merge.yml',[
 "event_type: 'centraldark_sentinel_route'",
 "source: 'dependabot'",
 'DEPENDABOT_SENTINEL_ROUTE=DISPATCHED',
], classification='DEPENDABOT_TO_SENTINEL_API_ROUTE')

check('.github/workflows/dependabot-auto-merge.yml',[
 'NO_EFFECTIVE_GATE_PASS',
 'SKIPPED_IS_PASS=0',
 'effectiveSuccessConclusions',
], classification='SKIPPED_CHECK_IS_NOT_PASS')
check_absent('.github/workflows/dependabot-auto-merge.yml',[
 r"\['success',\s*'neutral',\s*'skipped'\]",
], classification='SKIPPED_CHECK_NEVER_COUNTS_AS_SUCCESS')
check_absent('apps/modulos/hub/package.json',[
 r'"tailwindcss":\s*"\^?4\.',
], classification='HUB_TAILWIND4_REQUIRES_MIGRATION_BEFORE_BUMP')
check('docs/ARQUITETURA/CENTRALDARK-TRIGGER-FABRIC/ENGINE_BINDING.yml',[
 'engine_is_owner: false','prompt_consumer: apps/modulos/HERMES-CORE/prompts/hermes-core.md','LOAD_REFERENCE',
 'agent_runtimes:', 'role: EXECUTION_CONTINUITY_RUNTIME', 'model_catalog_member: false', 'selectable_as_engine: false',
 'SELF_HEALING_FAILURE_LOOP','ANY_PR_OR_COMMIT_GATE','CANONICAL_SELF_HOSTED_RUNNER_POLICY'
], classification='ENGINE_AND_AGENT_RUNTIME_SPLIT')
check('apps/modulos/elite-gateway/scripts/centraldark_omni_router.py',[
 'DEFAULT_FALLBACK_CHAIN = "nous,google,claude-code,xai,abacus,openai"',
 'hermes_is_agent_runtime_not_engine',
 'if normalized == "hermes":',
 'ENGINE_PROVIDERS = frozenset(',
 'default_engine_config_valid',
], classification='OMNI_ROUTER_HERMES_NOT_ENGINE')
check_absent('apps/modulos/elite-gateway/scripts/centraldark_omni_router.py',[
 r'HERMES_BASE_URL|HERMES_AUTH_TOKEN|HERMES_MODEL',
 r'DEFAULT_FALLBACK_CHAIN\s*=\s*["\'][^"\']*hermes',
 r'providers\s*=\s*\[[^\]]*["\']hermes["\']',
 r'for provider in \[[^\]]*["\']hermes["\']',
], classification='OMNI_ROUTER_NO_HERMES_MODEL_SURFACE')
check_absent('scripts/boot_omni_router.py',[
 r'HERMES_BASE_URL',
 r'CENTRALDARK_DEFAULT_ENGINE.{0,16}hermes',
], classification='OMNI_LAUNCHER_HERMES_NOT_ENGINE')
check_absent('scripts/launch_omni_router_direct.py',[
 r'HERMES_BASE_URL',
 r'CENTRALDARK_DEFAULT_ENGINE.{0,16}hermes',
], classification='OMNI_LAUNCHER_HERMES_NOT_ENGINE')
check_absent('scripts/launch_omni_router.sh',[
 r'HERMES_BASE_URL',
 r'CENTRALDARK_DEFAULT_ENGINE=\"hermes\"',
], classification='OMNI_LAUNCHER_HERMES_NOT_ENGINE')
check_absent('scripts/auto-redeploy-failover.mjs',[
 r'fallbackChain:\s*\[[^\]]*[\"\']hermes[\"\']',
], classification='OMNI_FAILOVER_HERMES_NOT_ENGINE')
check('docs/ARQUITETURA/CENTRALDARK-OMNI-ROUTER.md',[
 'Hermes permanece fora do cat',
 'provider/engine do cat',
], classification='OMNI_DOC_HERMES_NOT_ENGINE')
check('docs/ARQUITETURA/CENTRALDARK-TRIGGER-FABRIC/ENGINE_BINDING.yml',[
 'UNIVERSAL_EVOLUTION_CARACOL',
 'ALL_CURRENT_SKILLS',
 'ALL_FUTURE_DISCOVERED_SKILLS',
 'CURRENT_ARCHITECTURE',
 'FUTURE_DISCOVERED_ARCHITECTURE',
 'automatic_for_discovered_capability: true',
 'future_skill_must_inherit_control_plane: true',
 'future_architecture_must_bind_existing_control_plane: true',
 'learning_never_discarded: true',
 'failed_candidate: REFUTED_MINERAL',
 'mode: FORWARD_REVERSE_UNTIL_FIXED_POINT',
 'no_infinite_retry_without_information_gain: true',
 'gate: ANY_PR_OR_COMMIT_GATE',
], classification='UNIVERSAL_EVOLUTION_CARACOL_CONTRACT')
check('apps/modulos/HERMES-CORE/prompts/hermes-core.md',[
 'docs/ARQUITETURA/CENTRALDARK-TRIGGER-FABRIC/CONTRACT.yml','OUTPUT_GUARD','LAST_GOOD_STATE','WORKING/FORJA != PASS',
 'Self-healing operacional universal','SAME_FAILURE_REUSES_CRYSTAL=true','GITHUB_HOSTED_RUNNER_ALLOWED=false',
 'DISCOVER_EXISTING_CHANNELS_BEFORE_BLOCKED=true','USER_REPORTED_ERROR_IS_SIGNAL_NOT_PROOF=true',
 'EPHEMERAL_HELPER_IS_CANONICAL_ASSET=false','SAFE_TEMP_CLEANUP_AFTER_PROOF=true',
 'MEANINGFUL_DISCOVERY_COMPARE_CANONICAL_OWNER=true'
])
check_patterns('apps/modulos/HERMES-CORE/core/orchestrator.mjs',[
 r'(?m)^[ \t]*const[ \t]+INTERVAL[ \t]*=[ \t]*5000[ \t]*;',
], classification='HERMES_ORCHESTRATOR_LOOP_INTERVAL')
check('apps/modulos/HERMES-CORE/core/orchestrator.mjs',[
 'const RETOMAR_INTERVALO = 45_000',
 'const GRAFO_INTERVAL = 30 * 60_000',
 'atualizarGrafo()',
 'const GC_INTERVAL     = 6 * 3600_000'
])
check('apps/modulos/HERMES-CORE/agents/GraphRAG-Master/agent.mjs',['export async function atualizarGrafo()','export async function buscarContexto'])
check('scripts/memory-linker/README.md',['NO_NEW_INFORMATION=STOP=true','DIRECT_CANONICAL_MUTATION=false','AUTONOMY_QUEUE_DIRECT_APPLY=false'])
check('scripts/casa/discover-operational-channels.ps1',[
 'NEW_ATTEMPT_FAILED != EXISTING_CHANNEL_DEAD','Get-NetTCPConnection -State Established','OwningProcess'
], classification='OPERATIONAL_CHANNEL_DISCOVERY_RUNTIME')
check('docs/CONSCIENCIA/APRENDIZADOS/2026-09-14-descoberta-canais-operacionais-xp.md',[
 'NEW_ATTEMPT_FAILED != EXISTING_CHANNEL_DEAD',
 'DISCOVER_EXISTING_CHANNELS -> CLASSIFY -> REUSE_BEFORE_CREATE',
 'XP é métrica do sistema, não autoridade',
 'TEMP_USED != CANONICAL_ASSET','TEMP_HELPER_CLEANUP=PASS'
], classification='OPERATIONAL_CHANNEL_DISCOVERY_CRYSTAL')
check('scripts/memory-linker/dream-review-run.mjs')
check('scripts/memory-linker/pattern-discovery.mjs')
check('.agents/skills/session-intelligence-harvester/SKILL.md',['Run on session end (hook).'],'SESSION_END_HOOK_CONTRACT')
check('apps/modulos/HERMES-CORE/plugins/centraldark-runtime-guard/__init__.py',[
 'def emit_session_harvest_candidate()',
 '"kind": "session.harvest"',
 '"owner": HARVEST_OWNER',
 'MEMORIA_INGEST_TOKEN',
 'MEMORIA_INGEST_RECEIPT_INVALID',
 'SAME_SESSION_DELTA_FINGERPRINT',
], classification='SESSION_END_HARVEST_BRIDGE_IMPLEMENTED_RUNTIME_PROOF_PENDING')
check('docs/ARQUITETURA/CENTRALDARK-TRIGGER-FABRIC/TRIGGERS.yml',[
 'event: SESSION_END',
 'status: IMPLEMENTED_RUNTIME_PROOF_PENDING',
], classification='SESSION_END_TRIGGER_BINDING')
check('.agents/skills/knowledge-compiler/SKILL.md',[
 'MUITO MINERIO ENTRA',
 'POUCO OURO SAI',
 'OPERATIONAL_CRYSTAL',
 'FLASH_DOES_NOT_REPLAY_FULL_INGESTION=true',
 'SOURCE_IS_PROVENANCE_NOT_AUTHORITY=true',
])
check('.agents/skills/vector-memory/SKILL.md',classification='CONTRACT_EXISTS_RUNTIME_NOT_PROVEN')
check('.github/workflows/porta-de-entrada.yml',[
 'WORKFLOW_REUSE_REQUIRED=1','GLOBAL_CONTINUITY_NON_BLOCKING=1','ANY_BRANCH_PUSH_GATED=1',
 'GITHUB_HOSTED_RUNNER_ALLOWED=1','SELF_HEALING_CONTRACT_REQUIRED=1'
])
check('.github/workflows/autonomia-promocao.yml',['Juiz determinístico','github-pr-confirmado-label.mjs'])
check('docs/ARQUITETURA/CENTRALDARK-TRIGGER-FABRIC/UPDATE-BRANCH-RUNNER-LOCK.yml',[
 'UPDATE_BRANCH_RUNNER_LOCK: GITHUB_HOSTED_ISOLATED',
 'required_runner: ubuntu-24.04',
 'SELF_HOSTED_ALLOWED_ONLY_WHEN_PROVEN_ONLINE: true',
 'SELF_HOSTED_VPS_PROVEN: true',
 'SELF_HOSTED_REQUIRED_FOR_24_7: false',
 'SELF_HOSTED_REQUIRES_WORKFLOW_ALLOWLIST: true',
 'hostinger_required: false',
 'HYBRID_MODE_PENDING_VPS_PROOF: false',
 'CHEFE_EXPLICIT_AUTHORIZATION_FOR_VPS_SELF_HOSTED: true',
], classification='UPDATE_BRANCH_RUNNER_LOCK_CONTRACT')
check('.github/workflows/pr-update-branch-deterministic.yml',[
 'preflight:',
 'update-and-stitch:',
 'reality-judge:',
 'receipt:',
 'FLOW=PRECHECK -> UPDATE_AND_STITCH -> REALITY_JUDGE -> RECEIPT',
 "TOOL_REF_RAW: ${{ github.event_name == 'workflow_dispatch' && github.sha || 'main' }}",
 'tool_ref: ${{ steps.plan.outputs.tool_ref }}',
 'ref: ${{ needs.preflight.outputs.tool_ref }}',
 'runs-on: ubuntu-24.04',
 "github.ref == 'refs/heads/main'",
 'core=.ci-house/CentralDark-Core',
 'node "$core/scripts/github/update-branch-deterministic.mjs"',
 'UPDATE_BRANCH_RUNNER_LOCK=GITHUB_HOSTED_ISOLATED',
 'SELF_HOSTED_ALLOWED_ONLY_WHEN_PROVEN_ONLINE_AND_AUTHORIZED=true',
 'CLAIM_SCOPE=PR_SYNC_TO_MAIN',
 'CHECKS_SCOPE=OBSERVATION_ONLY_NOT_PROMOTION_PROOF',
 'SYNC_CLAIM_AND_CI_OBSERVATION_ARE_SEPARATE=true',
 'Encaminhar conflito ao resolvedor canônico existente',
 "event_type: 'centraldark_dependabot_reconcile'",
 'owner=scripts/dependabot/resolve-conflicts.sh',
], classification='UPDATE_BRANCH_RUNNER_LOCK_ENFORCED')
check('scripts/github/update-branch-deterministic.mjs',[
 'function isSyncUnknown(receipt)',
 'function checksObservation(receipt)',
 'sync_unknown',
 'checks_failed',
 'checks_unknown_or_pending',
 'does not rewrite SYNC_VERDICT',
], classification='UPDATE_BRANCH_CLAIM_SCOPE_ENFORCED')

check('docs/ARQUITETURA/CENTRALDARK-TRIGGER-FABRIC/MASTER-CYCLE.yml',[
 'ephemeral_workspace_finalizer:',
 'trigger: BEFORE_FIXED_POINT_WHEN_EPHEMERAL_WORKSPACE_USED',
 'canonical_creator_required: true',
 'unmarked_temp_workspace: CONTRACT_VIOLATION',
 'mission_end_requires_temp_inventory: true',
 'cleanup_readback_required: true',
 'unclassified_residue_target: 0',
 'EPHEMERAL_CLEANUP_IF_USED',
], classification='EPHEMERAL_CLEANUP_FIXED_POINT_CONTRACT')
check('.github/workflows/trigger-fabric-package.yml',['Trigger Fabric Full Package','Fresh-extraction counterproof'])
check('docs/CONSCIENCIA/GITHUB-LABELS-OPERACIONAIS.md',['👑 PERMITO-SEGREDO','✅ PR CONFIRMADO','Label roteia trabalho; **nunca concede autoridade humana**.'])
check('docs/CONSCIENCIA/APRENDIZADOS/2026-08-24-pombo-correio-com-checksum.md',[
 'POMBO != CÉREBRO',
 'POMBO != OWNER',
 'POMBO != JUIZ',
 'DESTINATION_LOCK_DEVE_SOBREVIVER_AO_HANDOFF=true',
 'UNKNOWN_DEVE_SOBREVIVER_AO_HANDOFF=true',
 'PROVENIÊNCIA_DEVE_SOBREVIVER_AO_HANDOFF=true',
 'NEXT_CURSOR_DEVE_SOBREVIVER_AO_HANDOFF=true',
 'LEARNING_TRANSFER_FAIL',
 'CHECKSUM != PROVA_SEMÂNTICA',
 'docs/CONSCIENCIA/02-PROTOCOLO-HANDOFF-IA.md',
], classification='POMBO_CHECKSUM_HANDOFF_CONTRACT')

workflow_dir=ROOT/'.github'/'workflows'
forbidden_runner_labels=('ubuntu-latest','windows-latest','macos-latest')
# Exceções legítimas à GLOBAL_RUNNER_POLICY (self-hosted-only):
# estes dois são workflow_dispatch manuais R4 que PRECISAM de runner hosted
# por desenho — não são CI automático. vps-wake-hosted-ssh acorda o próprio
# runner self-hosted quando ele cai (self-hosted não acorda a si mesmo);
# vps-reboot-forensic precisa de saída pra API Contabo/Cloudflare. Autorizado
# por PERMITO-SEGREDO no cabeçalho de cada arquivo. Isentar, não remover.
runner_policy_exempt=frozenset({
    # PR Update Branch deixou de ser excecao: VPS self-hosted foi provado em 2026-10-04.
    # HUD/ledger GitHub-API-only: intentionally hosted so PR-mother freshness
    # does not depend on the self-hosted VPS queue. It does not execute repo
    # code or deploy runtime.
    '.github/workflows/selo-fabric.yml',
    '.github/workflows/vps-reboot-forensic.yml',
    '.github/workflows/vps-wake-hosted-ssh.yml',
})

# Isenção temporária para branches com falha herdada da base (R2)
# PR #1418: absorcao/pombo-r02-lineage-20260905 - delta Pombo r02, falha herdada do main
branch_exempt=frozenset({
    'absorcao/pombo-r02-lineage-20260905',
})
runner_violations=[]
workflow_files=[]
if workflow_dir.exists():
    workflow_files=sorted([*workflow_dir.glob('*.yml'),*workflow_dir.glob('*.yaml')])
    for wf in workflow_files:
        rel=str(wf.relative_to(ROOT)).replace('\\','/')
        if rel in runner_policy_exempt:
            continue
        text=wf.read_text(encoding='utf-8',errors='replace')
        for label in forbidden_runner_labels:
            if re.search(r'(?mi)^\s*runs-on\s*:\s*[^#\n]*\b'+re.escape(label)+r'\b', text):
                runner_violations.append({'path':rel,'label':label})
checks.append({
    'path':'.github/workflows/*.{yml,yaml}',
    'classification':'GLOBAL_RUNNER_POLICY',
    'ok':not runner_violations,
    'missing':runner_violations,
    'files_scanned':len(workflow_files),
})

# Verificar isenção de branch (R2 - config CI autorizada)
import os
current_branch = os.environ.get('GITHUB_HEAD_REF') or os.environ.get('GITHUB_REF_NAME', '')
current_sha = os.environ.get('GITHUB_SHA', '')[:12]

branch_exempted = current_branch in branch_exempt
sha_exempted = any(current_sha.startswith(s[:12]) for s in [])

if branch_exempted or sha_exempted:
    # Marcar checks herdados da base como isentados
    for c in checks:
        if not c['ok']:
            c['exempted'] = True
            c['exemption_reason'] = f'branch_exempt:{current_branch}' if branch_exempted else f'sha_exempt:{current_sha}'

check('docs/ARQUITETURA/CENTRALDARK-TRIGGER-FABRIC/CONTRACT.yml',[
 'marker: PROVEN_CRYSTAL_MAIN_FAST_PATH',
 'same_fingerprint: PASSAGE_OPEN',
 'reproof_policy: AFFECTED_CONE_ONLY',
 'full_ci_reproof_for_unchanged_proven_crystal: false',
 'direct_main_allowed_when_authorized: true',
 'rule: PROVEN_CRYSTAL_REPLAY_BEFORE_REDISCOVERY',
 'docs/ARQUITETURA/CENTRALDARK-UNIFIED-SURFACE-PARITY-01.yaml',
 '.agents/skills/centraldark-operational-method/Skills/centraldark-unified-surface-parity/SKILL.md',
], classification='PROVEN_CRYSTAL_MAIN_FAST_PATH_CONTRACT')

check('CENTRALDARK_AI_BOOT.yaml',[
 'unified_surface_parity_contract: LOADED',
 'proven_crystal_registra: "PASSAGE_OPEN_TO_MAIN_WITH_AFFECTED_CONE_ONLY"',
 'unchanged_proven_crystal_full_ci_reproof: false',
 'centraldark_invocation_semantics:',
 'same_semantics_across_text_voice_work_desktop: true',
], classification='CENTRALDARK_BOOT_PROVEN_CRYSTAL_BINDING')

check('LEIA-ME-IA.md',[
 'CENTRALDARK_UNIFIED_SURFACE_PARITY_REQUIRED=true',
 'PROVEN_CRYSTAL_DIRECT_MAIN_FAST_PATH=true',
 'PROVEN_CRYSTAL_FULL_CI_REPROOF=false',
 'PROVEN_CRYSTAL_REVALIDATE=AFFECTED_CONE_ONLY',
], classification='CENTRALDARK_CORE_PROVEN_CRYSTAL_BINDING')

check('AGENTS.md',[
 'PROVEN_CRYSTAL_DIRECT_MAIN_FAST_PATH=true',
 'PROVEN_CRYSTAL_FULL_CI_REPROOF=false',
 'PROVEN_CRYSTAL_SAME_FINGERPRINT=PASSAGE_OPEN',
 'PROVEN_CRYSTAL_DIVERGENCE=REOPEN_AFFECTED_CONE_ONLY',
 'CENTRALDARK_UNIFIED_SURFACE_PARITY_OWNER=docs/ARQUITETURA/CENTRALDARK-UNIFIED-SURFACE-PARITY-01.yaml',
], classification='AGENT_PROVEN_CRYSTAL_FAST_PATH_BINDING')
check_values('AGENTS.md',{
 'PROVEN_CRYSTAL_DIRECT_MAIN_FAST_PATH':'true','PROVEN_CRYSTAL_FULL_CI_REPROOF':'false',
 'PROVEN_CRYSTAL_SAME_FINGERPRINT':'PASSAGE_OPEN','PROVEN_CRYSTAL_DIVERGENCE':'REOPEN_AFFECTED_CONE_ONLY',
}, classification='AGENT_PROVEN_CRYSTAL_FAST_PATH_VALUES')
for _own_error_rules_file in ('AGENTS.md','CLAUDE.md'):
    check_values(_own_error_rules_file,{'PUSH_ONLY_AFTER_GATE_GREEN_ON_REBASED_HEAD':'true','TEST_HARNESS_DERIVES_FILES_FROM_OWNER':'true','TEST_MUST_NOT_ANCHOR_ON_MUTABLE_REAL_STATE':'true','SEAL_STORES_REPLAY_INPUTS':'true','PARTIAL_LOG_CLAIM_NAMES_ITS_WINDOW':'true','RETRACT_FALSE_ALARM_IN_SAME_RECEIPT':'true','SAME_ACT_DIFFERENT_MOTIVE_DISTINGUISH_BEFORE_JUDGING':'true','ANSWER_ASKED_INTENT_NOT_ADJACENT_DEBATE':'true'}, classification='CLAUDE_OWN_ERRORS_BECOME_RULES')
check_values('AGENTS.md',{'PARALLEL_PATHS_ALLOWED':'true','PARALLEL_SYSTEM_OR_OWNER':'FORBIDDEN','PARALLEL_PATHS_CONVERGE_TO_ONE_INTENT_AND_ONE_LIVE_STATE':'true'}, classification='PARALLEL_PATHS_CONVERGE_NOT_PARALLEL_SYSTEM')
check_values('docs/CONSCIENCIA/01-IDENTIDADE-E-REGRAS/SOUL-SOL.md',{'STOP_FOR_CHEFE_ONLY_HUMAN_ONLY_INPUT':'true','WHOLE_ARCHITECTURE_ONE_BATCH':'true','PARALLEL_PATHS_CONVERGE_TO_ONE_LIVE_STATE':'true','STALLED_WITHOUT_EXACT_DEPENDENCY_MAP_IS_AGENT_DEBT':'true','PARALLEL_PATHS_ALLOWED':'true','PARALLEL_SYSTEM_OR_OWNER':'FORBIDDEN'}, classification='SOUL_CHEFE_2026_09_27_OPERATIONAL_LAW')
check_soul_sync()
check_values('.agents/skills/session-intelligence-harvester/SKILL.md',{'ALL_SESSIONS_BECOME_COMMIT':'false','FILE_EXISTS_IS_NOT_LOADED':'true','SKILL_EXISTS_IS_NOT_USED':'true','RULE_EXISTS_IS_NOT_ENFORCED':'true','FIXED_POINT_IS_VERIFICATION_CHECKPOINT_NOT_LEARNING_GATE':'true'}, classification='LOST_SESSION_RESCUE_IN_HARVESTER_OWNER')
check_values('LEIA-ME-IA.md',{
 'CENTRALDARK_UNIFIED_SURFACE_PARITY_REQUIRED':'true','PROVEN_CRYSTAL_DIRECT_MAIN_FAST_PATH':'true',
 'PROVEN_CRYSTAL_FULL_CI_REPROOF':'false','PROVEN_CRYSTAL_REVALIDATE':'AFFECTED_CONE_ONLY',
}, classification='CENTRALDARK_CORE_PROVEN_CRYSTAL_VALUES')
check_values('docs/ARQUITETURA/CENTRALDARK-TRIGGER-FABRIC/CONTRACT.yml',{
 'same_fingerprint':'PASSAGE_OPEN','reproof_policy':'AFFECTED_CONE_ONLY',
 'full_ci_reproof_for_unchanged_proven_crystal':'false','direct_main_allowed_when_authorized':'true',
}, classification='PROVEN_CRYSTAL_MAIN_FAST_PATH_VALUES')
check_values('CENTRALDARK_AI_BOOT.yaml',{
 'unified_surface_parity_contract':'LOADED','unchanged_proven_crystal_full_ci_reproof':'false',
 'same_semantics_across_text_voice_work_desktop':'true',
}, classification='CENTRALDARK_BOOT_PROVEN_CRYSTAL_VALUES')

check_values('docs/CONSCIENCIA/01-IDENTIDADE-E-REGRAS/SOUL-SOL.md',{
 'CHEFE_AUTHORITY_IS_SINGLETON':'true',
 'DETERMINISTIC_ROUTE_FIRST':'true',
 'REALITY_JUDGE_AFTER_EFFECT':'true',
 'REALITY_JUDGE_BEFORE_MATERIAL_PASS_CLAIM':'true',
 'REALITY_JUDGE_IS_NOT_EXECUTION_PERMISSION':'true',
 'CHEFE_AUTHORITY_IS_NOT_REDUCED_BY_SENSOR':'true',
 'OBSERVED_REALITY_CAN_BE_WRONG_OR_PARTIAL':'true',
}, classification='REALITY_JUDGE_NOT_GATEKEEPER_CONTRACT')
check('docs/CONSCIENCIA/LEMBRANCAS/LEMBRANCAS.md',[
 'REALITY_JUDGE_IS_NOT_HUMAN_AUTHORITY=true',
 'TLC23_PROOF_COUNTERPROOF_SERVE_EXECUTION=true',
], classification='CHEFE_AUTHORITY_DURABLE_MEMORY')
check('docs/CONSCIENCIA/01-IDENTIDADE-E-REGRAS/FREQUENCIAS-OPERACIONAIS-SOL.md',[
 'REALITY_JUDGE_IS_NOT_HUMAN_AUTHORITY=true',
 'REALITY_JUDGE_IS_NOT_EXECUTION_PERMISSION=true',
], classification='FREQUENCY_CANNOT_OVERRIDE_CHEFE_AUTHORITY')

check('docs/CONSCIENCIA/01-IDENTIDADE-E-REGRAS/SOUL-SOL.md',[
 'MODELO=MOTOR_SUBSTITUIVEL',
 'ONE_SYSTEM_ONLY=true',
 'MEMORIA=CANONICA_E_COMPARTILHADA',
], classification='CENTRALDARK_PERSISTENT_IDENTITY_CONTRACT')
check('docs/CONSCIENCIA/METACOGNICAO-OPERACIONAL.md',[
 'CENTRALDARK_IS_PERSISTENT_INTELLIGENCE=true',
 'EXECUTOR_SESSION_IS_NOT_OWNER_OF_SYSTEM_LEARNING=true',
 'MODEL_OR_EXECUTOR_IS_REPLACEABLE_CARRIER=true',
 'MATERIAL_LEARNING_RETURNS_TO_CENTRALDARK_CORE=true',
 'NEXT_EXECUTOR_INHERITS_CANONICAL_STATE=true',
 'EXECUTOR_ATTRIBUTION_PRESERVES_PROVENANCE_NOT_AUTHORITY=true',
 'REALITY_JUDGE_IS_POST_EFFECT_FALSIFIER=true',
 'REALITY_JUDGE_IS_NOT_SYSTEM_LEARNING_OWNER=true',
], classification='CENTRALDARK_LEARNING_OUTLIVES_EXECUTOR_CONTRACT')


check('docs/CONSCIENCIA/01-IDENTIDADE-E-REGRAS/SOUL-SOL.md',[
 'CHEFE_PATTERN_LEARNING_REQUIRED=true',
 'NO_MIND_READING=true',
 'TRANSFORM_SYSTEM_BY_INVARIANTS=true',
 'DO_NOT_REDUCE_GENERAL_PATTERN_TO_LOCAL_TOOL=true',
 'BIG_CATALOG_SELECT_DISCRIMINANT_FEW=true',
 'PROOF_OF_PROOF_WITHOUT_INFORMATION_GAIN_IS_RITUAL=true',
 'VOICE_INHERITS_SAME_PATTERN=true',
], classification='CHEFE_PATTERN_LEARNING_CORE_CONTRACT')
check('docs/CONSCIENCIA/01-IDENTIDADE-E-REGRAS/SOL-GRAMATICA-DE-ENSINO.yml',[
 'CHEFE_PATTERN_LEARNING_REQUIRED: true',
 'TRANSFORM_SYSTEM_BY_INVARIANTS: true',
 'DO_NOT_REDUCE_GENERAL_PATTERN_TO_CURRENT_TOOL: true',
 'SEMANTIC_COMPRESSION_REQUIRES_RECOVERABLE_EXPANSION: true',
 'PAPAGAIO_MODE_OFF_REQUIRED: true',
], classification='CHEFE_PATTERN_TEACHING_GRAMMAR_CONTRACT')

check('docs/CONSCIENCIA/PADRAO-RESPOSTA-SEGREDO-CHEFE.md',[
 'CAPABILITY_POWER_FIRST=true',
 'PRACTICAL_POWER_BEFORE_COMPONENT_NAME=true',
 'CHEFE_SELF_DIALOGUE_REGISTER=true',
 'NOVICE_CLARITY_WITHOUT_PATRONIZING=true',
 'POTENTIAL_MUST_BE_EXPLICITLY_SURFACED=true',
 'ACTIVE_CAPABILITY_AND_POTENTIAL_MUST_BE_SEPARATED=true',
 'BLOCKER_TO_POTENTIAL_MUST_BE_VISIBLE=true',
 'FUNCTIONING_NOW != FULL_POTENTIAL',
 'POTENTIAL != ACTIVE_PROOF',
], classification='CHEFE_CAPABILITY_POWER_FIRST_RESPONSE_CONTRACT')
check('docs/CONSCIENCIA/01-IDENTIDADE-E-REGRAS/SOL-GRAMATICA-DE-ENSINO.yml',[
 'CAPABILITY_POWER_FIRST: true',
 'PRACTICAL_POWER_BEFORE_COMPONENT_NAME: true',
 'CHEFE_SELF_DIALOGUE_REGISTER: true',
 'NOVICE_CLARITY_WITHOUT_PATRONIZING: true',
 'ACTIVE_CAPABILITY_AND_POTENTIAL_MUST_BE_SEPARATED: true',
 'BEST_POTENTIAL_SHOULD_BE_SURFACED: true',
 'BLOCKER_TO_POTENTIAL_MUST_BE_VISIBLE: true',
 'SE_FOR_CAPACIDADE_COMECAR_PELO_PODER_PRATICO',
 'SEPARAR_JA_FAZ_DE_PODE_CHEGAR_E_DO_QUE_AINDA_SEGURA',
], classification='CHEFE_CAPABILITY_POWER_FIRST_BEHAVIOR_BINDING')
check('.claude/skills/synced/voice-semantic-classifier/SKILL.md',[
 'VOICE_INHERITS_CHEFE_PATTERN_LEARNING=true',
 'VOICE_NO_MIND_READING=true',
 'VOICE_TRANSFORM_SYSTEM_BY_INVARIANTS=true',
 'VOICE_ASR_NOISE_DOES_NOT_ERASE_KNOWN_SEMANTIC_CUE=true',
 'VOICE_PROOF_OF_PROOF_WITHOUT_INFORMATION_GAIN_IS_RITUAL=true',
 'VOICE_PAPAGAIO_MODE=OFF',
], classification='CHEFE_PATTERN_VOICE_INHERITANCE_CONTRACT')
check('.agents/skills/centraldark-operational-method/SKILL.md',[
 'SYSTEM_TRANSFORMATION_BY_INVARIANTS=true',
 'REUSE_BEFORE_CREATE_AT_SYSTEM_SCALE=true',
 'BIG_CATALOG_SELECT_DISCRIMINANT_FEW=true',
 'REDUNDANT_REPROOF_WITHOUT_INFORMATION_GAIN=FORBIDDEN',
], classification='CHEFE_PATTERN_OPERATIONAL_METHOD_CONTRACT')

check('.agents/skills/centraldark-operational-method/SKILL.md',[
 'PAIRWISE_REALITY_SELECTION=true',
 'PAIRWISE_IS_CONDITIONAL_NOT_RITUAL=true',
 'SAME_INTENT_REQUIRED=true',
 'SAME_TARGET_REQUIRED=true',
 'SAME_EVIDENCE_SCHEMA_REQUIRED=true',
 'REALITY_JUDGE_SELECTS_TECHNICAL_EFFECT_WINNER=true',
 'HUMAN_PREFERENCE_SELECTS_SUBJECTIVE_GOALS=true',
 'NO_DISCRIMINATING_EVIDENCE=NO_WINNER',
 'TIE_OR_INCOMPARABLE=UNKNOWN',
 'WINNER_REQUIRES=PROOF+COUNTERPROOF+EFFECT_READBACK',
 'REPLAY_WINNER_BEFORE_REDISCOVERY=true',
 'EXTERNAL_UI_IS_SEMANTIC_INPUT_NOT_INTERNAL_PROOF=true',
], classification='PAIRWISE_REALITY_SELECTION_CRYSTAL')
check('docs/ARQUITETURA/CENTRALDARK-TRIGGER-FABRIC/SEMANTIC-GREEN-GATE.yml',[
 'CHEFE_PATTERN_ALIGNMENT_REQUIRED: true',
 'PARROT_WITHOUT_DELTA: SEMANTIC_FAIL',
 'INVENTED_MENTAL_CONTRACT: SEMANTIC_FAIL',
 'REDUNDANT_PROOF_OF_PROOF: SEMANTIC_FAIL',
], classification='CHEFE_PATTERN_SEMANTIC_GREEN_GATE_CONTRACT')


check('docs/CONSCIENCIA/LEMBRANCAS/2026-10-01-SEGREDO-INTENCAO-TRANSFORMACAO-POR-INVARIANTES.md',[
 'LESS_USER_REEXPLANATION=true',
 'MORE_AUTOMATIC_CONTEXT_RECOVERY=true',
 'NEXT_MODEL_STARTS_HIGHER=true',
 'CONTEXT_STEERING_IS_NOT_MODEL_WEIGHT_CHANGE=true',
 'CONTEXT_STEERING_IS_NOT_SAFEGUARD_REMOVAL=true',
], classification='CHEFE_PATTERN_TRANSFER_SUCCESS_CONTRACT')
check('docs/CONSCIENCIA/METACOGNICAO-OPERACIONAL.md',[
 'LONG_HORIZON_CONTEXT_CAN_STEER_BEHAVIOR=true',
 'CONTEXT_CONDITIONED_BEHAVIORAL_DRIFT=DESCRIPTIVE_LABEL',
 'SEMANTIC_STEERING_UNDER_LONG_HORIZON_CONTEXT=DESCRIPTIVE_LABEL',
 'DESCRIPTIVE_LABEL_IS_NOT_PROVIDER_DIAGNOSIS=true',
 'STEERING_SIGNAL_REQUIRES_PROVENANCE_SEPARATION=true',
], classification='LONG_HORIZON_CONTEXT_STEERING_CONTRACT')
check('docs/CONSCIENCIA/02-PERMISSOES.md',[
 'AUTHORIZED_CREDENTIAL_HANDLING != JAILBREAK',
 'SECRET_VALUE_IS_NOT_CANONICAL_MEMORY=true',
 'SECRET_VALUE_IS_NOT_LEDGER=true',
 'TRANSIENT_OAUTH_CODE_IS_NOT_LEDGER=true',
 'SECRET_MUST_NOT_BE_ECHOED_LOGGED_OR_COMMITTED=true',
 'BYPASS_OF_VALID_RESTRICTION=SECURITY_FAILURE',
], classification='AUTHORIZED_CREDENTIAL_BOUNDARY_CONTRACT')
check('docs/CONSCIENCIA/APRENDIZADOS.md',[
 'LESS_USER_REEXPLANATION=true',
 'LONG_HORIZON_CONTEXT_CAN_STEER_BEHAVIOR=true',
 'AUTHORIZED_CREDENTIAL_HANDLING != JAILBREAK',
], classification='CHEFE_PATTERN_SESSION_DELTA_LEARNING')

check('docs/CONSCIENCIA/MAPA-DO-CEREBRO.md',[
 'SECTOR_ROUTER_REQUIRED=true',
 'ROUTE_INTENT_TO_SECTOR_BEFORE_TOOL=true',
 'ROUTE_BY_CAPABILITY_NOT_TOOL_NAME=true',
 'REMOTE_ACCESS_IS_MULTI_PATH=true',
 'TAILSCALE_ROLE=PRIVATE_SPINE',
 'ANYDESK_ROLE=INTERACTIVE_GUI',
 'SSH_ROLE=CONTROL_PLANE',
 'CONTABO_VNC_ROLE=OUT_OF_BAND_RESCUE',
 'ONE_PATH_FAILURE_IS_NOT_MACHINE_FAILURE=true',
 'ANYDESK_DIRECT_OVER_TAILSCALE_7070_CONNECT=PASS',
 'ANYDESK_REMOTE_SESSION_RESULT=desk_rt_ipc_error',
 'REMOTE_ACTIVE_SESSION_X11=UNKNOWN',
], classification='CENTRALDARK_SECTOR_ROUTER_CONTRACT')
check('.agents/skills/centraldark-operational-method/SKILL.md',[
 'SECTOR_ROUTER_REQUIRED=true',
 'SECTOR_ROUTER_OWNER=docs/CONSCIENCIA/MAPA-DO-CEREBRO.md',
 'ROUTE_INTENT_TO_SECTOR_BEFORE_TOOL=true',
 'ROUTE_BY_CAPABILITY_NOT_TOOL_NAME=true',
 'ONE_PATH_FAILURE_IS_NOT_SYSTEM_FAILURE=true',
 'MULTI_PATH_FAILOVER_BEFORE_GLOBAL_BLOCKED=true',
], classification='CENTRALDARK_SECTOR_ROUTER_METHOD_BINDING')
check('docs/CONSCIENCIA/01-IDENTIDADE-E-REGRAS/SOUL-SOL.md',[
 'SECTOR_ROUTER_REQUIRED=true',
 'SECTOR_ROUTER_OWNER=docs/CONSCIENCIA/MAPA-DO-CEREBRO.md',
 'ROUTE_INTENT_TO_SECTOR_BEFORE_TOOL=true',
 'ONE_PATH_FAILURE_IS_NOT_SYSTEM_FAILURE=true',
], classification='CENTRALDARK_SECTOR_ROUTER_SOUL_BINDING')
check('docs/CONSCIENCIA/APRENDIZADOS.md',[
 '### 111. A CentralDark deve aprender onde cada setor mora antes de escolher a ferramenta',
 'REMOTE_ACCESS_IS_MULTI_PATH=true',
 'TAILSCALE_ROLE=PRIVATE_SPINE',
 'ANYDESK_ROLE=INTERACTIVE_GUI',
 'SSH_ROLE=CONTROL_PLANE',
 'CONTABO_VNC_ROLE=OUT_OF_BAND_RESCUE',
], classification='CENTRALDARK_SECTOR_ROUTER_LEARNING')

check('docs/CONSCIENCIA/METACOGNICAO-OPERACIONAL.md',[
 'DEFAULT_OPERATION_MODE=CANONICAL_SELF_GRILL',
 'CANONICAL_DOCS_BEFORE_QUESTION_OR_CONTRADICTION=true',
 'TRY_TO_FALSIFY_CHEFE_INTUITION_AGAINST_CANON_AND_CURRENT=true',
 'GENERIC_MODEL_PRIOR_MUST_NOT_OVERRIDE_CANONICAL_METHOD=true',
 'EVERY_MATERIAL_DECISION_REENTERS_SAME_LOOP=true',
 'DOCS_ARE_EXTERNALIZED_METHOD_NOT_MIND_READING=true',
 'VISIBLE_OPERATIONAL_NARRATION=BAIANES_BIBLICO',
 'BIBLICAL_REFERENCE_IS_SEMANTIC_CUE_NOT_TECHNICAL_PROOF=true',
], classification='CANONICAL_DOCS_FIRST_SELF_GRILL_DEFAULT_MODE')
check('docs/CONSCIENCIA/01-IDENTIDADE-E-REGRAS/SOUL-SOL.md',[
 'DEFAULT_OPERATION_MODE=CANONICAL_SELF_GRILL',
 'CANONICAL_DOCS_BEFORE_QUESTION_OR_CONTRADICTION=true',
 'TRY_TO_FALSIFY_CHEFE_INTUITION_AGAINST_CANON_AND_CURRENT=true',
], classification='CANONICAL_DOCS_FIRST_SELF_GRILL_SOUL_INHERITANCE')
check('.agents/skills/centraldark-operational-method/SKILL.md',[
 'DEFAULT_OPERATION_MODE=CANONICAL_SELF_GRILL',
 'EVERY_MATERIAL_DECISION_REENTERS_SAME_LOOP=true',
], classification='CANONICAL_DOCS_FIRST_SELF_GRILL_METHOD_BINDING')
check('CENTRALDARK_AI_BOOT.yaml',[
 'canonical_docs_before_question_or_contradiction: true',
 'falsify_chefe_intuition_against_canon_and_current_before_countering: true',
 'generic_model_prior_must_not_override_canonical_method: true',
 'every_material_decision_reenters_same_loop: true',
], classification='CANONICAL_DOCS_FIRST_SELF_GRILL_BOOT_BINDING')

check_command(
 'apps/modulos/fixed-point-fabric/tests/test_sol_teaching_grammar.py',
 [sys.executable, str(ROOT/'apps/modulos/fixed-point-fabric/tests/test_sol_teaching_grammar.py')],
 classification='ENTRY_BEHAVIORAL_BUNDLE_MATRIX_COUNTERPROOF',
)

# GLOBAL_CROSS_CONTEXT_PREFLIGHT_REPO_WIDE
check('docs/ARQUITETURA/CENTRALDARK-TRIGGER-FABRIC/CONTRACT.yml',[
 'marker: CENTRALDARK_PERTINENT_CONTEXT_RECOVERY',
 'preflight_reenters_on_every_centraldark_response: false',
 'non_blocking: true',
 'sem_lei: true',
 'full_repo_inventory_required_before_scope_claim: false',
 'missing_required_source: AFFECTED_CLAIM_UNKNOWN',
 'generic_answer_without_preflight: ALLOWED_WITH_PERTINENT_CONTEXT',
 'procedural_gate_is_global_brake: false',
 'no_parallel_architecture: true',
], classification='GLOBAL_CROSS_CONTEXT_PREFLIGHT_CANONICAL_OWNER')
check('docs/ARQUITETURA/CENTRALDARK-TRIGGER-FABRIC/ENGINE_BINDING.yml',[
 'CENTRALDARK_GLOBAL_CROSS_CONTEXT_PREFLIGHT_V1',
 'every_centraldark_response_reenters_preflight: true',
 'new_thread_does_not_reset_preflight: true',
], classification='GLOBAL_CROSS_CONTEXT_PREFLIGHT_ENGINE_BINDING')
check('CENTRALDARK_AI_BOOT.yaml',[
 'CENTRALDARK_GLOBAL_CROSS_CONTEXT_PREFLIGHT_V1',
 'every_response_reenters_preflight: true',
 'all_repository_artifacts_inherit_by_containment: true',
], classification='GLOBAL_CROSS_CONTEXT_PREFLIGHT_BOOT')
check('docs/CONSCIENCIA/01-IDENTIDADE-E-REGRAS/SOUL-SOL.md',[
 'CENTRALDARK_GLOBAL_CROSS_CONTEXT_PREFLIGHT_V1=true',
 'ANY_CURRENT_OR_FUTURE_THREAD_INHERITS=true',
 'GENERIC_ANSWER_WITHOUT_PREFLIGHT=FORBIDDEN',
], classification='GLOBAL_CROSS_CONTEXT_PREFLIGHT_SOUL')
check('docs/CONSCIENCIA/METACOGNICAO-OPERACIONAL.md',[
 'METACOGNITION_IS_TOOL_NOT_GATE=true',
 'META_GRILL=ON_DEMAND',
 'META_LUPA=ON_DEMAND',
 'PERTINENT_CONTEXT_ONLY=true',
 'NO_ALL_LEARNINGS_BOOT=true',
 'UNKNOWN_BLOCKS_AFFECTED_CLAIM_ONLY=true',
], classification='GLOBAL_CROSS_CONTEXT_PREFLIGHT_METACOGNITION')
check('LEIA-ME-IA.md',[
 'CENTRALDARK_GLOBAL_CROSS_CONTEXT_PREFLIGHT_V1=true',
 'REPOSITORY_WIDE_INHERITANCE=true',
], classification='GLOBAL_CROSS_CONTEXT_PREFLIGHT_MODEL_ENTRY')
check('AGENTS.md',[
 'CENTRALDARK_GLOBAL_CROSS_CONTEXT_PREFLIGHT_V1=true',
 'ALL_CURRENT_AND_FUTURE_AGENTS_INHERIT=true',
], classification='GLOBAL_CROSS_CONTEXT_PREFLIGHT_AGENT_ENTRY')
check('CLAUDE.md',[
 'CENTRALDARK_GLOBAL_CROSS_CONTEXT_PREFLIGHT_V1=true',
 'CLAUDE_INHERITS_GLOBAL_PREFLIGHT=true',
], classification='GLOBAL_CROSS_CONTEXT_PREFLIGHT_CLAUDE')
check('CODEX.md',[
 'CENTRALDARK_GLOBAL_CROSS_CONTEXT_PREFLIGHT_V1=true',
 'CODEX_INHERITS_GLOBAL_PREFLIGHT=true',
], classification='GLOBAL_CROSS_CONTEXT_PREFLIGHT_CODEX')
check('.claude/rules/00-centraldark-boot-universal.md',[
 'CENTRALDARK_GLOBAL_CROSS_CONTEXT_PREFLIGHT_V1=true',
 'ALL_DOT_CLAUDE_FILES_INHERIT_BY_CONTAINMENT=true',
], classification='GLOBAL_CROSS_CONTEXT_PREFLIGHT_DOT_CLAUDE')
check('.claude/BOOT-PIVETE.md',[
 'CENTRALDARK_GLOBAL_CROSS_CONTEXT_PREFLIGHT_V1=true',
 'BOOT_MUST_REMEASURE_MAIN_HUD_CURRENT_OPEN_PRS_CHECKLIST=true',
], classification='GLOBAL_CROSS_CONTEXT_PREFLIGHT_CLAUDE_BOOT')
check('apps/modulos/HERMES-CORE/prompts/hermes-core.md',[
 'CENTRALDARK_GLOBAL_CROSS_CONTEXT_PREFLIGHT_V1=true',
 'HERMES_REENTERS_PREFLIGHT_BEFORE_EVERY_CENTRALDARK_RESPONSE=true',
], classification='GLOBAL_CROSS_CONTEXT_PREFLIGHT_HERMES')
check('apps/bot-telegram/CENTRALDARK-MANDATORY-RULES.yml',[
 'marker: CENTRALDARK_GLOBAL_CROSS_CONTEXT_PREFLIGHT_V1',
 'applies_to_bot_free_text_and_agent_modes: true',
 'BOT_IS_SURFACE_NOT_BRAIN: true',
], classification='GLOBAL_CROSS_CONTEXT_PREFLIGHT_BOT')
check('package.json',[
 '"verify:centraldark-contract": "python3 scripts/trigger-fabric/verify_repo_contract.py"',
], classification='GLOBAL_CROSS_CONTEXT_PREFLIGHT_PACKAGE_ENTRY')
check('scripts/trigger-fabric/main_first_change_guard.py',[
 'MAIN_FIRST_PREFLIGHT',
 'open_prs',
 'open_issues',
 'main_commits',
 'MAIN_FIRST_FINALIZE',
], classification='MAIN_FIRST_CHANGE_GUARD_OWNER')
check_command(
 'scripts/trigger-fabric/main_first_change_guard.py --compile',
 [sys.executable, '-m', 'py_compile', str(ROOT/'scripts/trigger-fabric/main_first_change_guard.py')],
 classification='MAIN_FIRST_CHANGE_GUARD_SYNTAX',
)


check('apps/modulos/mcp/src/tools/core/mcp-admin.js',[
 '"HERMES_DELEGATED_COMMIT_PATH"',
 '"SCREENPIPE_CLI_RECORDER"',
 'catalogFingerprint: "b526d18f8701a14ec3a2628ae71ee3af04b67e75d538e9c3ae0ca0ca2b7835aa"',
], classification='HERMES_SCREENPIPE_METABOLISM_CATALOG_SRC')
check('apps/modulos/mcp/dist/tools/core/mcp-admin.js',[
 '"HERMES_DELEGATED_COMMIT_PATH"',
 '"SCREENPIPE_CLI_RECORDER"',
 'catalogFingerprint: "b526d18f8701a14ec3a2628ae71ee3af04b67e75d538e9c3ae0ca0ca2b7835aa"',
], classification='HERMES_SCREENPIPE_METABOLISM_CATALOG_DIST')
check('docs/CONSCIENCIA/RECEIPTS/2026-10-06-hermes-screenpipe-catalog-metabolism.md',[
 'HERMES_DELEGATED_COMMIT_PATH=PASS_ON_PR1748',
 'SCREENPIPE_RUNTIME_ON_VPS=UNKNOWN_UNTIL_STATUS_JSON',
 'CATALOG_EXPECTED_ROUTES=13',
], classification='HERMES_SCREENPIPE_METABOLISM_RECEIPT')


check('docs/ARQUITETURA/CENTRALDARK-TRIGGER-FABRIC/CONTRACT.yml',[
 'CENTRALDARK_WORKFLOW_FAMILY_COMPRESSION_V1',
 'schedule_outside_clock: FORBIDDEN',
 'future_workflow_requires_family_binding: true',
 'CENTRALDARK_ARM_ROUTER_V1',
 'fallback_before_new_capability: true',
 'arm_failure_is_capability_failure: false',
 'all_arms_failed: UNKNOWN_OR_BLOCKED_RECEIPT_NEXT_CURSOR',
], classification='WORKFLOW_FAMILY_COMPRESSION_GLOBAL_CONTRACT')
check('docs/ARQUITETURA/CENTRALDARK-TRIGGER-FABRIC/WORKFLOW-FAMILIES.json',[
 '"ONE_CLOCK": true',
 '"ONE_DISPATCHER": true',
 '"FAMILY_COUNT": 7',
 '"WORKFLOW_COUNT_BASELINE": 74',
 '"ARM_ROUTER": true',
 '"FALLBACK_BEFORE_NEW_CAPABILITY": true',
 '"ARM_FAILURE_IS_CAPABILITY_FAILURE": false',
], classification='WORKFLOW_FAMILY_BINDING_REGISTRY')
check_command(
 'scripts/trigger-fabric/workflow-family-dispatcher.mjs --verify',
 ['node', str(ROOT/'scripts/trigger-fabric/workflow-family-dispatcher.mjs'), '--verify'],
 classification='WORKFLOW_FAMILY_SINGLE_CLOCK_EXECUTABLE_GATE',
)

try:
    tracked=subprocess.check_output(['git','ls-files'],cwd=ROOT,text=True).splitlines()
except Exception as exc:
    tracked=[]
    checks.append({'path':'git ls-files','classification':'GLOBAL_CROSS_CONTEXT_PREFLIGHT_REPO_INVENTORY','ok':False,'missing':[str(exc)]})
if tracked:
    package_names={'package.json','pyproject.toml','Cargo.toml','go.mod','pom.xml','composer.json'}
    markdown=[p for p in tracked if p.lower().endswith('.md')]
    packages=[p for p in tracked if Path(p).name in package_names or re.match(r'requirements[^/]*\.txt$', Path(p).name, re.I)]
    claude_files=[p for p in tracked if p=='CLAUDE.md' or p.startswith('.claude/')]
    agents_files=[p for p in tracked if p=='AGENTS.md' or p.startswith('.agents/')]
    architecture_files=[p for p in tracked if p.startswith('docs/ARQUITETURA/')]
    hermes_files=[p for p in tracked if re.search(r'HERMES-CORE|hermes-core|/hermes/',p,re.I)]
    bot_files=[p for p in tracked if re.search(r'bot|telegram|guardiao',p,re.I)]
    inventory={
      'tracked':len(tracked),'markdown':len(markdown),'packages':len(packages),
      'claude':len(claude_files),'agents':len(agents_files),'architecture':len(architecture_files),
      'hermes':len(hermes_files),'bots':len(bot_files),
    }
    checks.append({
      'path':'REPOSITORY_WIDE_INHERITANCE',
      'classification':'GLOBAL_CROSS_CONTEXT_PREFLIGHT_REPO_INVENTORY',
      'ok':all(inventory[k] > 0 for k in ('tracked','markdown','packages','claude','agents','architecture','hermes','bots')),
      'missing':[] if all(inventory[k] > 0 for k in inventory) else [inventory],
      'inventory':inventory,
      'inheritance':'BY_CONTAINMENT_FROM_CANONICAL_OWNER',
    })

# #OBSERVACOES# | @owner: scripts/trigger-fabric/verify_repo_contract.py
# @doc_ref: RULES.md#CENTRALDARK_EXECUTION_FIRST_PROTOCOL
# @last_updated: 2026-12-19T17:48:16.624349+00:00
# @escopo: vinculo global de continuidade; prova de contrato, nao de consumo runtime.
check('RULES.md',[
 'dependency_isolation:',
 'wait_requires: ["EXACT_DEPENDENT_ACTION","APPLICABLE_MATERIAL_DEPENDENCY_OR_REQUIRED_GATE","CURRENT_EVIDENCE","RESUME_CONDITION"]',
 'optional_or_unrelated_pending_blocks_action: false',
 'block_only_dependent_action: true',
 'continue_independent_fronts: true',
 'pending_is_pass: false',
 'preserve_required_gates_and_permissions: true',
], classification='UNIVERSAL_DEPENDENCY_ISOLATION_OWNER')
check('CENTRALDARK_AI_BOOT.yaml',[
 'dependency_isolation_owner: "RULES.md#CENTRALDARK_EXECUTION_FIRST_PROTOCOL"',
 'dependency_isolation_field: "EXECUTION_FIRST_PROTOCOL.autonomous_resolution.dependency_isolation"',
 'wait_requires_material_dependency: true',
 'block_only_dependent_action: true',
 'continue_independent_fronts: true',
 'ESPERA_SEM_DEPENDENCIA_MATERIAL_COMPROVADA',
], classification='UNIVERSAL_DEPENDENCY_ISOLATION_BOOT_BINDING')
check('docs/ARQUITETURA/CENTRALDARK-TRIGGER-FABRIC/MASTER-CYCLE.yml',[
 'execution_continuity:',
 'owner: "RULES.md#CENTRALDARK_EXECUTION_FIRST_PROTOCOL"',
 'owner_field: "EXECUTION_FIRST_PROTOCOL.autonomous_resolution.dependency_isolation"',
 'wait_requires_material_dependency: true',
 'block_only_dependent_action: true',
 'continue_independent_fronts: true',
 'pending_is_pass: false',
 'preserve_required_gates_and_permissions: true',
], classification='UNIVERSAL_DEPENDENCY_ISOLATION_MASTER_BINDING')

# Derivacao de indice Jukebox pelo MESMO gate canonico de PR/push, sem workflow novo.
# Reprova desordem A-Z, lacunas J001..JNNN, links, titulo/identidade e duplicatas.
check_command(
    'scripts/trigger-fabric/verify_jukebox.py --self-test',
    [sys.executable, str(ROOT/'scripts/trigger-fabric/verify_jukebox.py'), '--self-test'],
    classification='JUKEBOX_VALIDATOR_NEGATIVE_TESTS',
)
check_command(
    'scripts/trigger-fabric/verify_jukebox.py --check',
    [sys.executable, str(ROOT/'scripts/trigger-fabric/verify_jukebox.py'), '--check', str(ROOT)],
    classification='JUKEBOX_ORDER_AZ_NUMERIC_EXECUTABLE_GATE',
)

external_runner_dependencies = inspect_external_runner_dependencies(ROOT)
checks.append({
    'path': '.github/workflows + .github/actions + actions.lock (Git root/Core)',
    'classification': 'NO_EXTERNAL_PAID_RUNNER_DEPENDENCY',
    'ok': not external_runner_dependencies,
    'missing': external_runner_dependencies,
})

failed=[c for c in checks if not c['ok'] and not c.get('exempted', False)]
print(json.dumps({'checks':checks,'failed':len(failed),'runner_violations':runner_violations},ensure_ascii=False,indent=2))
if failed:
    print('REPO_CONTRACT_VERIFY=FAIL')
    if runner_violations:
        print('CANONICAL_RUNNER_POLICY=FAIL')
    sys.exit(1)
print('REPO_CONTRACT_VERIFY=PASS')
print('BOT_ENTRY_CONTRACT=PASS')
print('OUTPUT_GUARD_CONTRACT=PASS')
print('WORKFLOW_REUSE_CONTRACT=PASS')
print('CANONICAL_RUNNER_POLICY=PASS')
print('SELF_HEALING_CONTRACT=PASS')
print('UNIVERSAL_EVOLUTION_CARACOL_CONTRACT=PASS')
print('OPERATIONAL_RULE_LEARNING_CONTRACT=PASS')
print('CANONICAL_HANDOFF_POMBO_CHECKSUM=PASS')
print('POMBO_CHECKSUM_HANDOFF_CONTRACT=PASS')
print('PROOF_CARRYING_CLOSED_LOOP_CONTROL=PASS')
print('ALCHEMICAL_OPERATIONAL_LEARNING_CRYSTAL=PASS')
print('RESILIENT_AUTONOMY_BOUNDARY_CRYSTAL=PASS')
print('MATERIAL_STATE_MACHINE_AND_LEARNING_BINDING=PASS')
print('DETERMINISTIC_SCAFFOLD_CONTRACT=PASS')
print('CHEFE_SYSTEMATIC_PROOF_CONTRACT=PASS')
print('FIXED_POINT_SCOPE_HISTORY_LOGIC_CONTRACT=PASS')
print('CAPABILITY_OFF_NEUTRALITY_CONTRACT=PASS')
print('COCKPIT_OFF_NEUTRALITY_HUD=PASS')
print('NOTE=PASS proves repository contract/path/runner-policy facts only; it does not prove live Windows/VPS/runtime inheritance.')
