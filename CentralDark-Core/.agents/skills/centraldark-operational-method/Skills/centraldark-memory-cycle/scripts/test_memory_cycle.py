import copy
import unittest
from memory_cycle import plan, compare, verify

A, B = 'a'*64, 'b'*64

def snapshot():
    row = {'id':'rule-a','sha256':A,'state':'active'}
    return {'scope':'fixture-scope','coverage':'scoped','baseline_evidence':'test-baseline-ref',
            'candidate_evidence':'test-candidate-ref','baseline':[row], 'candidate':[dict(row)], 'authorized_changes':[]}

def change(data, key, action, authorized=True):
    data['authorized_changes'].append({'id':key,'action':action,'authorized':authorized,'evidence':'test-change-ref'})

def receipt(op='remember', scope='private'):
    return {'operation':op,'scope':scope,'target':'fixture-topic','source_refs':['test-source-ref'],
            'authorized':True,'claim_applied':False,'next_cursor':'fixture-complete',
            'evidence':{k:{'status':'PASS','ref':'test-'+k+'-ref'} for k in ('authorization','write','readback')}}

class PlannerTests(unittest.TestCase):
    def test_provider_read(self):
        self.assertEqual(plan('recall','provider','chatgpt',['personal_context.search'])['status'],'READY')
    def test_no_provider_crosswrite(self):
        self.assertEqual(plan('remember','provider','chatgpt',['personal_context_remember','personal_context_search'])['status'],'PENDING')
    def test_private_read(self):
        self.assertEqual(plan('recall','private','centraldark',['personal_context_search'])['status'],'READY')
    def test_private_write_requires_readback(self):
        self.assertEqual(plan('remember','private','centraldark',['personal_context_remember'])['status'],'PENDING')
    def test_private_write_ready_not_executed(self):
        r=plan('remember','private','centraldark',['personal_context_remember','personal_context_search'])
        self.assertEqual(r['status'],'READY'); self.assertFalse(r['executed'])
    def test_canonical_write_requires_git(self):
        self.assertEqual(plan('remember','canonical','centraldark',['personal_context_remember','personal_context_search'])['status'],'PENDING')
    def test_canonical_ready(self):
        self.assertEqual(plan('remember','canonical','centraldark',['github_read','github_write'])['status'],'READY')
    def test_dream_code_not_execution(self):
        self.assertEqual(plan('dreaming','private','centraldark',['dream_review'])['status'],'PENDING')
    def test_dream_native_with_readback(self):
        self.assertEqual(plan('dreaming','private','centraldark',['dream_review','dream_review_readback'])['status'],'READY')
    def test_forget_not_supersede(self):
        self.assertEqual(plan('forget','private','centraldark',['personal_context_remember','personal_context_search'])['status'],'PENDING')
    def test_forget_requires_coverage(self):
        self.assertEqual(plan('forget','provider','chatgpt',['provider_memory_settings'])['status'],'PENDING')
    def test_panel_or_text(self):
        self.assertEqual(plan('decision','provider','chatgpt',[])['steps'][0]['capability'],'text_confirmation')
        self.assertEqual(plan('decision','provider','chatgpt',['interactive_panel'])['steps'][0]['capability'],'interactive_panel')
    def test_resume_requires_live_and_checkpoint(self):
        self.assertEqual(plan('resume','private','centraldark',['personal_context_search'])['status'],'PENDING')
    def test_bad_intent(self):
        self.assertEqual(plan('unknown','private','centraldark',[])['status'],'FAIL')

class ComparisonTests(unittest.TestCase):
    def test_preserves(self):
        self.assertEqual(compare(snapshot())['status'],'PASS')
    def test_missing_old_record_fails(self):
        d=snapshot(); d['candidate']=[]; self.assertEqual(compare(d)['status'],'FAIL')
    def test_authorized_forget(self):
        d=snapshot(); d['candidate']=[]; change(d,'rule-a','forget'); self.assertEqual(compare(d)['status'],'PASS')
    def test_unauthorized_forget(self):
        d=snapshot(); d['candidate']=[]; change(d,'rule-a','forget',False); self.assertEqual(compare(d)['status'],'FAIL')
    def test_unauthorized_correction(self):
        d=snapshot(); d['candidate'][0]['sha256']=B; self.assertEqual(compare(d)['status'],'FAIL')
    def test_authorized_correction(self):
        d=snapshot(); d['candidate'][0]['sha256']=B; change(d,'rule-a','correct'); self.assertEqual(compare(d)['status'],'PASS')
    def test_supersede_keeps_hash(self):
        d=snapshot(); d['candidate'][0]['state']='superseded'; change(d,'rule-a','supersede'); self.assertEqual(compare(d)['status'],'PASS')
    def test_supersede_with_changed_hash(self):
        d=snapshot(); d['candidate'][0].update(state='superseded',sha256=B); change(d,'rule-a','supersede'); self.assertEqual(compare(d)['status'],'FAIL')
    def test_new_entry_requires_authorization(self):
        d=snapshot(); d['candidate'].append({'id':'rule-b','sha256':B,'state':'active'}); self.assertEqual(compare(d)['status'],'FAIL'); change(d,'rule-b','add'); self.assertEqual(compare(d)['status'],'PASS')
    def test_duplicate(self):
        d=snapshot(); d['candidate'].append(dict(d['candidate'][0])); self.assertEqual(compare(d)['status'],'FAIL')
    def test_missing_coverage(self):
        d=snapshot(); d['coverage']='unknown'; self.assertEqual(compare(d)['status'],'PENDING')
    def test_bad_hash(self):
        d=snapshot(); d['candidate'][0]['sha256']='fake'; self.assertEqual(compare(d)['status'],'FAIL')
    def test_unexecuted_delta(self):
        d=snapshot(); change(d,'rule-a','correct'); self.assertEqual(compare(d)['status'],'FAIL')
    def test_missing_change_evidence(self):
        d=snapshot(); d['candidate'][0]['sha256']=B; change(d,'rule-a','correct'); d['authorized_changes'][0]['evidence']='UNKNOWN'; self.assertEqual(compare(d)['status'],'PENDING')
    def test_empty_scope_not_proof(self):
        d=snapshot(); d['baseline']=[]; d['candidate']=[]; d['baseline_evidence']=''; self.assertEqual(compare(d)['status'],'PENDING')

class ReceiptTests(unittest.TestCase):
    def test_write_with_readback(self):
        self.assertEqual(verify(receipt())['status'],'PASS')
    def test_ack_not_write(self):
        d=receipt(); d['evidence']['write']['status']='PENDING'; self.assertEqual(verify(d)['status'],'PENDING')
    def test_write_not_readback(self):
        d=receipt(); del d['evidence']['readback']; self.assertEqual(verify(d)['status'],'PENDING')
    def test_na_not_required_proof(self):
        d=receipt(); d['evidence']['readback']['status']='NOT_APPLICABLE'; self.assertEqual(verify(d)['status'],'PENDING')
    def test_blank_reference(self):
        d=receipt(); d['evidence']['readback']['ref']='UNKNOWN'; self.assertEqual(verify(d)['status'],'PENDING')
    def test_failure_not_green(self):
        d=receipt(); d['evidence']['readback']['status']='FAIL'; self.assertEqual(verify(d)['status'],'FAIL')
    def test_missing_authorization(self):
        d=receipt(); d['authorized']=False; self.assertEqual(verify(d)['status'],'PENDING')
    def test_canonical_publication(self):
        d=receipt(scope='canonical'); self.assertEqual(verify(d)['status'],'PENDING'); d['commit_sha']='c'*40
        for k in ('comparison','publication'): d['evidence'][k]={'status':'PASS','ref':'test-'+k+'-ref'}
        self.assertEqual(verify(d)['status'],'PASS')
    def test_published_not_applied(self):
        d=receipt(); d['claim_applied']=True; self.assertEqual(verify(d)['status'],'PENDING')
        d['evidence']['application']={'status':'PASS','ref':'test-consumer-ref'}; self.assertEqual(verify(d)['status'],'PASS')
    def test_retrieval_not_live(self):
        d=receipt('resume'); d['evidence']={'retrieval':{'status':'PASS','ref':'test-retrieval-ref'}}; self.assertEqual(verify(d)['status'],'PENDING')
    def test_forget_needs_coverage(self):
        d=receipt('forget'); d['evidence']['removal_readback']={'status':'PASS','ref':'test-removal-ref'}; self.assertEqual(verify(d)['status'],'PENDING')
    def test_selection_not_confirmation(self):
        d=receipt('decision'); d['evidence']={}; self.assertEqual(verify(d)['status'],'PENDING')
    def test_decision_application_requires_authorization(self):
        d=receipt('decision'); d['claim_applied']=True; d['authorized']=False
        d['evidence']={k:{'status':'PASS','ref':'test-'+k+'-ref'} for k in ('confirmation','application')}; self.assertEqual(verify(d)['status'],'PENDING')
    def test_dreaming_needs_execution(self):
        d=receipt('dreaming'); self.assertEqual(verify(d)['status'],'PENDING')
    def test_invalid_status(self):
        d=receipt(); d['evidence']['readback']['status']='MAYBE'; self.assertEqual(verify(d)['status'],'FAIL')
    def test_missing_sources(self):
        d=receipt(); d['source_refs']=[]; self.assertEqual(verify(d)['status'],'PENDING')

if __name__ == '__main__':
    unittest.main()
