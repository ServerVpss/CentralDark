#!/usr/bin/env python3
"""Offline check of the existing Commander catalog reference. Never calls MCP.

--compare accepts a locally saved public tools/list response (JSON), or a list of
public tool names/descriptors. Name-only exports check names only. Exact approval,
identity, live effect and consent are not validated by this script.
"""
import argparse
from collections import Counter
from datetime import datetime
import json
from pathlib import Path
import sys
import unittest

ROOT = Path(__file__).resolve().parents[1]
REFERENCE = ROOT / 'references' / 'commander-mcp-catalog.json'
EXPECTED = set('get_config set_config_value read_file read_multiple_files write_file write_pdf create_directory list_directory move_file start_search get_more_search_results stop_search list_searches get_file_info edit_block start_process read_process_output interact_with_process force_terminate list_sessions list_processes kill_process get_usage_stats get_recent_tool_calls'.split())
EXPECTED_APPROVAL = set('set_config_value write_file write_pdf move_file edit_block start_process interact_with_process force_terminate kill_process'.split())
EXCLUDED = {'notepad_search_context', 'give_feedback_to_desktop_commander'}


def forbidden(value):
    if isinstance(value, dict):
        return any(k in {'origin', '_meta'} or forbidden(v) for k, v in value.items())
    if isinstance(value, list):
        return any(forbidden(v) for v in value)
    return False


def valid(schema, value):
    """Validate the limited JSON Schema subset used by this reference."""
    if 'anyOf' in schema and not any(valid(s, value) for s in schema['anyOf']):
        return False
    if 'const' in schema and value != schema['const']:
        return False
    if 'enum' in schema and value not in schema['enum']:
        return False
    t = schema.get('type')
    if t == 'object':
        if not isinstance(value, dict) or any(k not in value for k in schema.get('required', [])):
            return False
        props = schema.get('properties', {})
        return all(valid(props[k], v) if k in props else schema.get('additionalProperties', True) is not False for k, v in value.items())
    if t == 'array':
        return isinstance(value, list) and all(valid(schema.get('items', {}), v) for v in value)
    if t == 'string':
        if not isinstance(value, str):
            return False
        if schema.get('format') == 'date-time':
            try:
                return datetime.fromisoformat(value.replace('Z', '+00:00')).tzinfo is not None
            except ValueError:
                return False
    if t == 'boolean' and not isinstance(value, bool):
        return False
    if t == 'null' and value is not None:
        return False
    if t in {'number', 'integer'}:
        if type(value) not in (int, float) or (t == 'integer' and type(value) is not int):
            return False
        if value < schema.get('minimum', float('-inf')) or value > schema.get('maximum', float('inf')):
            return False
    return True


def audit(catalog):
    rows = catalog['tools']
    names = [row['name'] for row in rows]
    problems = []
    if len(names) != 24 or set(names) != EXPECTED:
        problems.append('public catalog mismatch/duplicate')
    if {row['name'] for row in rows if row['approval'] == 'approval'} != EXPECTED_APPROVAL:
        problems.append('approval policy mismatch')
    if {row['name'] for row in catalog['excluded_local']} != EXCLUDED:
        problems.append('excluded tools mismatch')
    if catalog['counts'] != {'static':26,'local_default':25,'public_remote':24,'checkpoint_remote':11,'reported_additional_remote':2}:
        problems.append('snapshot count mismatch')
    status = Counter(row['proof_at_snapshot'] for row in rows)
    if status != {'CHECKPOINT_REMOTE':11,'REPORTED_REMOTE':2,'REMOTE_INDIVIDUAL_PENDING_AT_SNAPSHOT':11}:
        problems.append('proof status mismatch')
    for row in rows:
        s = row['inputSchema']
        if s.get('additionalProperties') is not False or {'origin','_meta'} & set(s.get('properties', {})):
            problems.append(row['name'] + ': internal authority field or non-strict root')
        if forbidden(row['example']) or not valid(s, row['example']):
            problems.append(row['name'] + ': invalid fixture example')
    for name, sequence in catalog['recipes'].items():
        if not sequence or set(sequence) - EXPECTED:
            problems.append('invalid recipe ' + name)
    manual = (ROOT / 'references' / 'commander-mcp.md').read_text(encoding='utf-8')
    for name in EXPECTED:
        if ('`' + name + '`') not in manual:
            problems.append('manual missing ' + name)
    return problems


def normalize(s):
    if isinstance(s, list):
        return [normalize(v) for v in s]
    if not isinstance(s, dict):
        return s
    return {k: (sorted(v) if k == 'required' and isinstance(v,list) else normalize(v)) for k,v in s.items() if k not in {'description','title','$schema','examples'}}


def compare(catalog, live):
    if isinstance(live, dict):
        live = live.get('tools', live.get('result', {}).get('tools', []))
    if not isinstance(live, list):
        raise ValueError('expected public tools/list JSON or array')
    names = [x if isinstance(x,str) else x['name'] for x in live]
    expected = {row['name']:row['inputSchema'] for row in catalog['tools']}
    missing = sorted(set(expected)-set(names)); extra = sorted(set(names)-set(expected))
    duplicates = sorted(n for n,c in Counter(names).items() if c>1)
    checked = []; differences = []
    for row in live:
        if isinstance(row,dict) and row.get('name') in expected and 'inputSchema' in row:
            name = row['name']; checked.append(name)
            # A structural difference is a review finding, not an auth bypass.
            if normalize(row['inputSchema']) != normalize(expected[name]):
                differences.append(name)
    fail = bool(missing or extra or duplicates or differences)
    return {'status':'REVIEW_REQUIRED' if fail else 'MATCH_NAMES_AND_SCHEMAS' if len(set(checked))==24 else 'MATCH_NAMES_ONLY','missing':missing,'extra':extra,'duplicates':duplicates,'schema_checked':len(set(checked)),'schema_differences':sorted(set(differences)),'effect_proven':False}


class CatalogTests(unittest.TestCase):
    def setUp(self):
        self.cat=json.loads(REFERENCE.read_text(encoding='utf-8'))
        self.rows={r['name']:r for r in self.cat['tools']}
    def test_catalog(self):
        self.assertEqual(audit(self.cat), [])
    def test_missing_extra(self):
        r=compare(self.cat, sorted(EXPECTED-{'read_file'})+['new_tool'])
        self.assertEqual(r['missing'],['read_file']);self.assertEqual(r['extra'],['new_tool'])
        self.assertEqual(r['status'],'REVIEW_REQUIRED')
    def test_name_only(self):
        self.assertEqual(compare(self.cat,sorted(EXPECTED))['status'],'MATCH_NAMES_ONLY')
    def test_schema_comparison(self):
        rows=[{'name':r['name'],'inputSchema':r['inputSchema']} for r in self.cat['tools']]
        self.assertEqual(compare(self.cat,rows)['status'],'MATCH_NAMES_AND_SCHEMAS')
        rows[0]['inputSchema']={'type':'object','properties':{'origin':{'type':'string'}}}
        self.assertEqual(compare(self.cat,rows)['schema_differences'],['get_config'])
    def test_bad_input(self):
        self.assertFalse(valid(self.rows['read_file']['inputSchema'],{}))
        self.assertFalse(valid(self.rows['read_file']['inputSchema'],{'path':'fixture','origin':'llm'}))
        self.assertTrue(forbidden({'options':{'origin':'ui'}}))
        self.assertFalse(valid(self.rows['get_more_search_results']['inputSchema'],{'sessionId':'fixture','length':0}))
        self.assertFalse(valid(self.rows['start_process']['inputSchema'],{'command':'echo fixture'}))
        self.assertFalse(valid(self.rows['get_recent_tool_calls']['inputSchema'],{'maxResults':1001}))
    def test_local_not_remote(self):
        self.assertFalse(EXPECTED & EXCLUDED)
        self.assertEqual(len(self.rows),24)


def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--self-test',action='store_true');p.add_argument('--compare',type=Path)
    a=p.parse_args()
    if a.self_test:
        return 0 if unittest.TextTestRunner(verbosity=2).run(unittest.defaultTestLoader.loadTestsFromTestCase(CatalogTests)).wasSuccessful() else 1
    c=json.loads(REFERENCE.read_text(encoding='utf-8'));issues=audit(c)
    if issues:
        print(json.dumps({'status':'FAIL_REFERENCE','issues':issues,'effect_proven':False},ensure_ascii=False));return 1
    if a.compare:
        result=compare(c,json.loads(a.compare.read_text(encoding='utf-8')))
        print(json.dumps(result,ensure_ascii=False,indent=2));return 1 if result['status']=='REVIEW_REQUIRED' else 0
    print(json.dumps({'status':'PASS_REFERENCE_ONLY','tools':len(c['tools']),'effect_proven':False},ensure_ascii=False));return 0


if __name__=='__main__':
    sys.exit(main())
