import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import {discoverEasyPanel} from '../src/modes/admin/tools/easypanel-native.js';
const admin={admin:true,oauthScope:'mcp admin',callerUser:'fixture',correlationId:'cid',authProvenance:'verified_hub_admin'};
const secret='fixture-key-long-not-real';
const tools=['search_procedures','execute_query','execute_mutation','execute_destructive'].map(name=>({name,description:secret,inputSchema:{type:'object',properties:{query:{type:'string',default:secret}},required:['query']}}));
const creds=name=>name==='EASYPANEL_API_KEY'?secret:'';
function fixture(overrides={}){let calls=[],closed=0;const connect=async headers=>{calls.push({headers});return {listTools:async()=>({tools}),callTool:async input=>{calls.push(input);return {content:[{type:'text',text:JSON.stringify({procedure:'projects.list',label:secret})}]}},close:async()=>{closed++},...overrides}};return {connect,calls,closed:()=>closed}}
test('non-admin cannot read credential or connect',async()=>{for(const ctx of [{...admin,admin:false},{...admin,oauthScope:'mcp'},{...admin,callerUser:''},{...admin,authProvenance:'fake'}]){const r=await discoverEasyPanel(ctx,{},()=>{throw Error('must not read')},()=>{throw Error('must not connect')});assert.equal(r.status,'EASYPANEL_VERIFIED_ADMIN_REQUIRED')}});
test('missing credential and incomplete Access pair fail before network',async()=>{assert.equal((await discoverEasyPanel(admin,{},()=>'',()=>{throw Error('network')})).status,'EASYPANEL_CREDENTIAL_MISSING');assert.equal((await discoverEasyPanel(admin,{},n=>n==='EASYPANEL_CF_ACCESS_CLIENT_ID'?'id':creds(n),()=>{throw Error('network')})).status,'EASYPANEL_ACCESS_PAIR_INCOMPLETE')});
test('native catalog preserves 4 classified schemas but no secrets or mutation',async()=>{const f=fixture();const r=await discoverEasyPanel(admin,{},creds,f.connect);assert.equal(r.status,'NATIVE_CATALOG_MEASURED');assert.equal(r.items.length,4);assert.equal(r.items.find(x=>x.name==='execute_destructive').execution,'DESTRUCTIVE_BLOCKED');assert.equal(JSON.stringify(r).includes(secret),false);assert.equal(f.calls.length,1);assert.equal(f.closed(),1)});
test('search calls only discovered procedure tool, never execute or showSecrets',async()=>{const f=fixture();const r=await discoverEasyPanel(admin,{search:'scheduled scripts'},creds,f.connect);assert.equal(r.status,'NATIVE_PROCEDURES_DISCOVERED');assert.deepEqual(f.calls[1],{name:'search_procedures',arguments:{query:'scheduled scripts'}});assert.equal(JSON.stringify(r).includes(secret),false);assert.equal(f.closed(),1)});
test('schema mismatch never guesses arguments',async()=>{const f=fixture({listTools:async()=>({tools:[{name:'search_procedures',inputSchema:{type:'object',properties:{x:{type:'string'}},required:['x']}}]})});assert.equal((await discoverEasyPanel(admin,{search:'jobs'},creds,f.connect)).status,'EASYPANEL_SEARCH_SCHEMA_UNPROVEN');assert.equal(f.calls.length,1)});
test('unknown tools do not receive execution classification',async()=>{const f=fixture({listTools:async()=>({tools:[...tools,{name:'arbitrary_tool',inputSchema:{type:'object'}}]})});assert.equal((await discoverEasyPanel(admin,{},creds,f.connect)).items.length,4)});
test('network failures are sanitized and client is closed',async()=>{const f=fixture({listTools:async()=>{throw Error(secret)}});const r=await discoverEasyPanel(admin,{},creds,f.connect);assert.equal(r.ok,false);assert.equal(JSON.stringify(r).includes(secret),false);assert.equal(f.closed(),1)});
test('source and runtime copy contain identical helper bytes',async()=>{
  const [src,dist]=await Promise.all(['src','dist'].map(layer=>readFile(new URL('../'+layer+'/modes/admin/tools/easypanel-native.js',import.meta.url),'utf8')));
  assert.equal(src,dist);
});

test('Casa DEV requires explicit local binding and never reads external credentials',async()=>{
  const reads=[];const f=fixture();
  const r=await discoverEasyPanel(admin,{target:'casa_dev'},name=>{reads.push(name);return name==='EASYPANEL_DEV_API_KEY'?secret:''},f.connect);
  assert.equal(r.status,'EASYPANEL_DEV_BINDING_REQUIRED');assert.deepEqual(reads,['EASYPANEL_DEV_ENDPOINT']);assert.equal(f.calls.length,0);
});
test('Casa DEV has fixed endpoint, separate credential, and no external Access headers',async()=>{
  const reads=[];let captured;const f=fixture();
  const r=await discoverEasyPanel(admin,{target:'casa_dev'},name=>{reads.push(name);if(name==='EASYPANEL_DEV_ENDPOINT')return 'http://easypanel:3000/api/mcp';if(name==='EASYPANEL_DEV_API_KEY')return 'dev-fixture-not-a-real-key';throw Error('external credential read')},async(headers,endpoint)=>{captured={headers,endpoint};return f.connect(headers)});
  assert.equal(r.ok,true);assert.equal(r.target,'casa_dev');assert.equal(captured.endpoint,'http://easypanel:3000/api/mcp');assert.deepEqual(captured.headers,{Authorization:'Bearer dev-fixture-not-a-real-key'});assert.deepEqual(reads,['EASYPANEL_DEV_ENDPOINT','EASYPANEL_DEV_API_KEY']);assert.equal(JSON.stringify(r).includes('dev-fixture-not-a-real-key'),false);
});
test('rejects arbitrary targets and never falls back to external key',async()=>{
  const f=fixture();assert.equal((await discoverEasyPanel(admin,{target:'http://other/api/mcp'},()=>{throw Error('credential read')},f.connect)).status,'EASYPANEL_TARGET_INVALID');
  assert.equal((await discoverEasyPanel(admin,{target:'casa_dev'},n=>n==='EASYPANEL_DEV_ENDPOINT'?'http://easypanel:3000/api/mcp':n==='EASYPANEL_API_KEY'?secret:'',f.connect)).status,'EASYPANEL_CREDENTIAL_MISSING');assert.equal(f.calls.length,0);
});
