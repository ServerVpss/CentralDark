import test from 'node:test';
import assert from 'node:assert/strict';
import {presentLiveDiagnostic as p,presentLiveDetails as d,diagnosticAllowedForGeneration as allowed} from '../src/components/remoteLiveDiagnostic.mjs';
test('interleaved calls distinguish local result and effect verification',()=>{
 const a=p('AGENT_DIAG stage=exact_call state=ok code=EXACT_EXECUTION_MS operation=start_process call=1 count=42');
 const b=p('AGENT_DIAG stage=exact_call state=pending code=EXACT_VISUAL_EFFECT_UNVERIFIABLE operation=move_agent_cursor call=2');
 const c=p('AGENT_DIAG stage=exact_call state=ok code=EXACT_TERMINAL_ACKNOWLEDGED operation=start_process call=1 count=9');
 assert.match(a.detail,/#1.*start_process.*pode continuar ativo/);assert.equal(b.status,'NÃO COMPROVADO');assert.match(b.detail,/#2/);assert.match(c.detail,/#1.*Recibo.*9 ms/);
 assert.equal(p('AGENT_DIAG stage=exact_call state=pending code=REMOTE_TERMINAL_RECEIPT_UNCERTAIN operation=write_file call=3 count=1000').status,'AGUARDANDO');
 assert.equal(p('AGENT_DIAG stage=exact_call state=pending code=EXACT_CALL_DENIED operation=write_file call=4').status,'NEGADA');
});
test('details show known typed fields only and discard arbitrary text/identity',()=>{
 const rows=d({requester:'ChatGPT (cliente autenticado)',device:'Este dispositivo autorizado',parameters:{timeout_ms:150,pid:42,command:'CANARY_SECRET',path:'CANARY_SECRET'},result:{status:'running',verified:false,stdout:'CANARY_SECRET'},token:'CANARY_SECRET'});
 assert.equal(rows.length,6);assert.ok(rows.some(x=>x.label.includes('PID')&&x.value==='42'));assert.ok(rows.some(x=>x.label.includes('Efeito comprovado')&&x.value==='Não'));assert.ok(!JSON.stringify(rows).includes('CANARY_SECRET'));
 assert.deepEqual(d({requester:'CANARY_SECRET',device:'CANARY_SECRET',parameters:{timeout_ms:'CANARY_SECRET',unknown:'CANARY_SECRET'}}),[]);
 assert.equal(p('AGENT_DIAG stage=exact_call state=ok code=EXACT_CLAIM_VERIFIED operation=start_process call=1 CANARY_SECRET'),null);
});

test('generation switch removes old call details and rejects late replay while preserving general diagnostics',()=>{
 const call=(generation,sequence)=>({generation,sequence,message:`[TAURI] AGENT_DIAG stage=exact_call state=ok code=EXACT_CALL_RECEIVED operation=get_config call=${sequence}`,details:{requester:'Cliente autenticado',parameters:{},result:{fileReadLineLimit:17}}});
 const general={sequence:1,message:'[TAURI] AGENT_DIAG stage=managed_motor state=ok code=MOTOR_LOCAL_READY'};
 const old=call(1,2),next=call(2,3),late=call(1,4),missing={...call(1,5)};delete missing.generation;
 assert.equal(allowed(old,1),true);
 assert.equal(allowed(old,2),false);
 assert.equal(allowed(late,2),false);
 assert.equal(allowed(missing,2),false,'exact call without generation must fail closed');
 assert.equal(allowed(next,2),true);
 assert.equal(allowed(general,1),true);
 assert.equal(allowed(general,2),true);
 const visible=[general,old,next].filter(e=>allowed(e,2));
 assert.deepEqual(visible.map(e=>e.sequence),[1,3]);
 assert.deepEqual([...visible,late,missing].filter(e=>allowed(e,2)).map(e=>e.sequence),[1,3]);
 assert.equal(visible.some(e=>e.generation===1),false);
});