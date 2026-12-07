import test from 'node:test';
import assert from 'node:assert/strict';
const target = process.env.CD_ACTIVITY_TEST_TARGET || 'src';
assert.ok(['src', 'dist'].includes(target));
const { decorateToolResult, semanticOutcome } = await import('../' + target + '/tool-result-envelope.js');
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
test('structured failure is also a non-success in audit', () => {
  const payload = { structuredContent: { result: { ok: false, status: 'ERROR' } } };
  assert.equal(semanticOutcome(payload).ok, false);
  assert.equal(semanticOutcome(result(payload)).ok, false);
});
test('pending outer status cannot mask a failed nested operation', () => {
  const payload = { structuredContent: { status: 'RUNNING', result: { ok: false, status: 'ERROR' } } };
  assert.equal(activity(payload).state, 'FALHOU');
  assert.equal(semanticOutcome(payload).ok, false);
});
test('pending and explicit failure in one record are not conflated', () => {
  const payload = legacy({ status: 'PENDING', state: 'FAILED', ok: false });
  assert.equal(activity(payload).state, 'FALHOU');
  assert.equal(semanticOutcome(payload).ok, false);
});
test('nested structured pending is not a green audit', () => {
  const payload = { structuredContent: { result: { ok: false, status: 'PENDING' } } };
  assert.equal(activity(payload).state, 'PENDENTE');
  assert.equal(semanticOutcome(payload).ok, false);
});
test('consent remains pending while the MCP error and auth metadata remain intact', () => {
  const raw = { isError: true, content: [{ type: 'text', text: 'Consent required' }], _meta: { 'mcp/www_authenticate': ['fixture-only'] } };
  const r = decorateToolResult(raw, { errorCode: 'OAUTH_ADMIN_CONSENT_REQUIRED' });
  assert.equal(r.isError, true);
  assert.deepEqual(r._meta['mcp/www_authenticate'], raw._meta['mcp/www_authenticate']);
  assert.equal(r.structuredContent.centraldark.activity.state, 'PENDENTE');
  assert.equal(r.structuredContent.centraldark.activity.reason_code, 'AUTHORIZATION_REQUIRED');
});
test('transport failure takes precedence over pending payload', () => {
  const r = decorateToolResult(legacy({ status: 'PENDING' }), { errorCode: 'TOOL_EXECUTION_ERROR' });
  assert.equal(r.structuredContent.centraldark.activity.state, 'FALHOU');
  assert.equal(r.isError, true);
});
test('audit status never echoes the suffix of a provider error', () => {
  const raw = legacy({ ok: false, status: 'CONTABO_CREDENTIALS_MISSING:password=fixture-private' });
  const outcome = semanticOutcome(raw);
  assert.equal(outcome.status, 'CONTABO_CREDENTIALS_MISSING');
  assert.doesNotMatch(JSON.stringify(outcome), /fixture-private|password/);
});
test('legacy text, null, explicit success and blocked contracts remain compatible', () => {
  assert.equal(semanticOutcome(null).ok, true);
  assert.equal(semanticOutcome({ content: [{ type: 'text', text: 'plain' }] }).ok, true);
  assert.equal(semanticOutcome(legacy({ ok: true })).ok, true);
  assert.equal(semanticOutcome(legacy({ ok: false, executionStatus: 'blocked' })).blocked, true);
  assert.equal(semanticOutcome(legacy({ ok: false, executionStatus: 'blocked' })).ok, false);
});
