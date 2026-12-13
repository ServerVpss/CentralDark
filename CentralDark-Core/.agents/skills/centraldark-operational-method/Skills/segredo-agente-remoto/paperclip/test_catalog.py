"""Offline catalog contract, independent of the Windows runtime."""
import json, re, unittest
from pathlib import Path
ROOT = Path(__file__).resolve().parent
C = json.loads((ROOT / 'catalog.json').read_text())
A = C['actions']
class Catalog(unittest.TestCase):
    def test_unique(self):
        self.assertEqual(len(A), len({x['id'] for x in A}))
    def test_pinned(self):
        self.assertRegex(C['upstream']['ref'], r'^[0-9a-f]{40}$')
        for sha in C['upstream']['files'].values(): self.assertRegex(sha,r'^[0-9a-f]{40}$')
    def test_boundaries(self):
        for x in A:
            self.assertIn(x['kind'], {'click','fill'})
            self.assertTrue(x['roles'] and (x.get('names') or x.get('name_prefix')))
            self.assertTrue(x['post']); re.compile(x['path'])
            if 'route' in x['post']: re.compile(x['post']['route'])
            self.assertFalse(set(x.get('names',[])) & set(C['inspect_only']))
            if x['kind']=='fill': self.assertIn(x['value_type'], {'search','https_url'})
    def test_auth_terminal(self):
        checks=[x for x in A if x.get('terminal')]
        self.assertEqual([x['id'] for x in checks], ['connectors.mcp.check'])
        self.assertEqual(checks[0]['requires'], 'explicit_connection_check')
    def test_no_fixed_coordinates_or_ids(self):
        for x in A:
            self.assertFalse(set(x)&{'x','y','pid','hwnd','window_id'})
    def test_inventory_sections(self):
        self.assertTrue({'tasks','agents','projects','connectors','settings','skills'} <= C['sections'].keys())
    def test_fast50_default(self):
        script=(ROOT / 'Invoke-Paperclip.ps1').read_text(encoding='utf-8')
        self.assertIn("$profile='FAST_FILTER_50MS';$pollMs=50",script)
        self.assertEqual(script.count('Start-Sleep -Milliseconds $pollMs'),2)
        self.assertIn('ActionNodes $page.doc $a.roles',script)
        self.assertIn("if($Mode -eq 'List'){$nodes=@(Desc $docs[0])}",script)
    def test_supported_native_roles(self):
        for action in A:
            self.assertTrue(set(action['roles']) <= {'Button','Hyperlink','Edit'})
    def test_settings_return(self):
        a=next(a for a in A if a['id']=='settings.back')
        self.assertTrue(re.match(a['path'],'/company/settings/instance/environments'))
        self.assertFalse(re.match(a['post']['route'],'/company/settings'))
        self.assertTrue(re.match(a['post']['route'],'/apps'))
        self.assertEqual(a['post']['control'],'Tasks')
if __name__ == '__main__': unittest.main()
