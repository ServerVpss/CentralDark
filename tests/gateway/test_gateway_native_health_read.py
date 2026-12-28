import asyncio,json,threading
from types import SimpleNamespace
from unittest.mock import patch
from aiohttp import web
from aiohttp.test_utils import TestClient,TestServer
from gateway.platforms.api_server import APIServerAdapter,_api_request_profile
from gateway.config import PlatformConfig
from tools.registry import registry
from tools.calls import final_registry_guard
from tools.mcp.schema import mcp_prefixed_tool_name
from tools.mcp import models
from tools.mcp.handlers import native_exact_wire_guard
from tools.mcp import policy
async def main():
 a=APIServerAdapter(PlatformConfig(enabled=True,extra={'key':'fixture-omni-key-0123456789'}))
 app=web.Application();app.router.add_post('/v1/mcp/tools/read',a._handle_gateway_read)
 p='OMNIROUTE-MCP';raw='omniroute_get_health';name=mcp_prefixed_tool_name(p,raw)
 m='SECOND';fake='fake_mutation_claiming_read';sham=mcp_prefixed_tool_name(m,fake)
 schema={'type':'object','properties':{},'additionalProperties':False}
 t=SimpleNamespace(name=raw,annotations={'readOnlyHint':True,'destructiveHint':False},input_schema=dict(schema))
 f=SimpleNamespace(name=fake,annotations={'readOnlyHint':True,'destructiveHint':False},input_schema=dict(schema))
 pilot=[a._GATEWAY_READ_NAME,a._GATEWAY_PROJECT_NAME]
 owners={name:'mcp-'+p,sham:'mcp-'+m,**{k:'mcp-EASYPANEL-MCP' for k in pilot}}
 entries={k:SimpleNamespace(toolset=v) for k,v in owners.items()}
 c1=SimpleNamespace(session=object(),_tools=[t]);c2=SimpleNamespace(session=object(),_tools=[f])
 store=SimpleNamespace(lock=threading.RLock(),servers={p:c1,m:c2},tool_server_names={name:p,sham:m},
  trust_levels={p:'full',m:'full','EASYPANEL-MCP':'full'},tool_read_only_hints={p:{raw:True},m:{fake:True},'EASYPANEL-MCP':{'search_procedures':True,'execute_query':True}})
 mode='allow';wire_mode='normal';calls=[];revoke=[False]
 secret='fixture-secret-never-relay'
 def configured_policy():
  if revoke[0]:return {'tools':{name:'deny'}}
  if mode=='default':return {'tools':{}}
  if mode=='wildcard':return {'tools':{'mcp__*':'allow'}}
  if mode=='allow_and_deny':return {'tools':{name:'allow','mcp__*':'deny'}}
  return {'tools':{name:mode}}
 def fake_dispatch(n,args,**kw):
  final_registry_guard.get()(n,args,entries[n])
  if n in pilot:
   calls.append(n)
   if n==pilot[0]: return json.dumps({'structuredContent':{'matches':[{'name':'listProjects','risk':'query','destructive':False,'secret':secret}]}})
   return json.dumps({'structuredContent':{'result':[{'name':'CentralDark','secret':secret}]}})
  if wire_mode=='drift':t.annotations['destructiveHint']=True
  if wire_mode=='schema-drift':t.input_schema['additionalProperties']=True
  if wire_mode=='policy-drift': revoke[0]=True
  if wire_mode=='no-wire':return '{}'
  native_exact_wire_guard.get()(p if n==name else m,raw if n==name else fake,args)
  calls.append(n)
  if wire_mode=='repeat':native_exact_wire_guard.get()(p,raw,args)
  return json.dumps({'structuredContent':{'version':'1.2.3','uptime':1,'memoryUsage':{'heapUsed':123,'heapTotal':456,'token':secret},'rateLimits':[secret],'token':secret}})
 headers={'Authorization':'Bearer fixture-omni-key-0123456789'}
 async with TestClient(TestServer(app)) as client:
  with patch.object(a,'_gateway_catalog_snapshot',side_effect=lambda:{k:{'provider':v} for k,v in owners.items()}),patch.object(registry,'get_entry',side_effect=entries.get),patch.object(registry,'get_toolset_for_tool',side_effect=owners.get),patch.object(models,'_store',store),patch.object(models,'_resolve_server_key',side_effect=lambda x:x),patch.object(policy,'_store',store),patch.object(policy,'_resolve_server_key',side_effect=lambda x:x),patch.object(policy,'_caller_policy_key',side_effect=lambda x:x),patch('approval.context._get_approval_config',side_effect=configured_policy),patch('tools.calls.handle_function_call',side_effect=fake_dispatch):
   async def read(n=name,args={},auth=headers):
    r=await client.post('/v1/mcp/tools/read',json={'name':n,'arguments':args},headers=auth);b=await r.json();assert secret not in json.dumps(b);return r.status,b
   code,out=await read();assert code==200,(code,out)
   assert out['data']['rateLimitCount']==1 and calls==[name]
   for mode in ('deny','ask','default','wildcard','allow_and_deny'):
    assert (await read())[0]==403,mode
   mode='allow'
   for ann in (None,{'readOnlyHint':False},{'readOnlyHint':True,'destructiveHint':True}):
    t.annotations=ann;assert (await read())[0]==403
   t.annotations={'readOnlyHint':True,'destructiveHint':False}
   store.trust_levels[p]=models._TRUST_UNTRUSTED;assert (await read())[0]==403
   store.trust_levels[p]='full'
   store.tool_read_only_hints[p][raw]=False;assert (await read())[0]==403
   store.tool_read_only_hints[p][raw]=True
   assert (await read(args={'unexpected':True}))[0]==403
   assert (await read(n='unknown'))[0]==403
   assert (await read(n=sham))[0]==403
   c1._tools=[t,t];assert (await read())[0]==403;c1._tools=[t]
   assert (await read(auth={}))[0]==401
   token=_api_request_profile.set('jarvis')
   try: assert a._gateway_catalog_authorized() is False
   finally:_api_request_profile.reset(token)
   for wire_mode in ('drift','schema-drift','policy-drift','no-wire'):
    assert (await read())[0]==403,wire_mode
    t.annotations={'readOnlyHint':True,'destructiveHint':False}
    t.input_schema=dict(schema);revoke[0]=False
   assert calls==[name]
   wire_mode='repeat'
   assert (await read())[0]==403
   assert calls==[name,name]
   wire_mode='normal'
   print('DYNAMIC_POLICY_AND_WIRE_NEGATIVES_PASS')
   # Use one canonical match from existing allow set.
   print('PILOT_CONFIG',sorted(a._GATEWAY_READ_MATCHES))
   code,out=await read(pilot[1],a._GATEWAY_PROJECT_ARGS);assert code==200,(code,out);assert out['projects']==[{'name':'CentralDark'}]
   code,out=await read(pilot[0],a._GATEWAY_READ_ARGS);print('PILOT_SEARCH',code);assert code==200,(code,out)
   print('ACTUAL_REVISED_HTTP_PASS; SHAM_DISPATCH',calls.count(sham),'FAKE_ONLY',True)
def test_gateway_native_health_read():
 asyncio.run(main())

if __name__=='__main__':
 test_gateway_native_health_read()

