import test from 'node:test';
import assert from 'node:assert/strict';
import { decorateToolResult } from '../src/tool-result-envelope.js';
const result = payload => decorateToolResult(payload, { toolName: 'test', correlationId: 'cid-test' });
const activity = payload => result(payload).structuredContent.centraldark.activity;
const legacy = data => ({ content: [{ type: 'text', text: JSON.stringify(data) }] });
test('ordinary result preserves payload and is never a verified source', () => {
  const raw = { structuredContent: { item: 7 }, content: [{type:'text',text:'ok'}], _meta: { preserved: true } };
  const r = result(raw);
  assert.deepEqual(r.content, raw.content);
  assert.equal(r.structuredContent.item, 7);
  assert.equal(r._meta.preserved, true);
  assert.equal(r.structuredContent.centraldark.activity.state, 'RETORNO_RECEBIDO');
  assert.equal(r.structuredContent.centraldark.activity.source_verified, false);
  assert.deepEqual(r._meta.centraldark.activity, r.structuredContent.centraldark.activity);
});
test('legacy credentials failure is not green', () => {
  const a = activity(legacy({ok:false,status:'CONTABO_CREDENTIALS_MISSING:password=private-value'}));
  assert.equal(a.state,'FALHOU');
  assert.equal(a.reason_code,'CREDENTIALS_MISSING');
  assert.doesNotMatch(JSON.stringify(a), /private-value|password/);
});
test('structured nested failure is not hidden by outer transport success', () => {
  assert.equal(activity({structuredContent:{ok:true,result:{ok:false,status:'ERROR'}}}).state,'FALHOU');
});
test('explicit pending and blocked remain pending', () => {
  for (const status of ['pending','running','queued','blocked','UNKNOWN']) {
    assert.equal(activity(legacy({status,ok:false})).state,'PENDENTE');
  }
});
test('unreachable produces safe concrete reason', () => {
  const a=activity(legacy({ok:false,status:'TAILSCALE_OAUTH_BROKER_UNREACHABLE'}));
  assert.equal(a.reason_code,'ROUTE_UNREACHABLE');
  assert.equal(a.state,'FALHOU');
});
test('errors do not echo raw exception strings', () => {
  const a=activity({isError:true,content:[{type:'text',text:'Bearer leak'}]});
  assert.equal(a.state,'FALHOU');
  assert.doesNotMatch(JSON.stringify(a), /Bearer leak/);
});
test('claimed provider success remains returned, not proof', () => {
  assert.equal(activity(legacy({ok:true,status:'PASS'})).source_verified,false);
  assert.equal(activity(legacy({ok:true,status:'PASS'})).state,'RETORNO_RECEBIDO');
});
test('invalid argument error preserved', () => {
  const r=decorateToolResult(legacy({ok:false}),{errorCode:'INVALID_ARGUMENTS'});
  assert.equal(r.isError,true);
  assert.equal(r.structuredContent.centraldark.activity.state,'FALHOU');
});
