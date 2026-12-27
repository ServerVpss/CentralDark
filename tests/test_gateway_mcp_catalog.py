import importlib.util, json, sys
from pathlib import Path
from unittest.mock import patch
import pytest
from aiohttp import web
from aiohttp.test_utils import TestClient, TestServer
from gateway.config import PlatformConfig

path = Path('/tmp/cd-gateway-integral-candidate/gateway/platforms/api_server.py')
spec = importlib.util.spec_from_file_location('gateway.platforms.api_server_candidate', path)
m = importlib.util.module_from_spec(spec)
sys.modules[spec.name] = m
spec.loader.exec_module(m)

def adapter(key='real-test-only-key'):
    return m.APIServerAdapter(PlatformConfig(enabled=True, extra={'key': key} if key else {}))

def app(a):
    app=web.Application(middlewares=[a._make_profile_prefix_middleware()])
    for method, path, handler in a._http_route_table():
        # Only candidate catalog paths, avoiding unrelated environmental routes.
        if path.startswith('/v1/mcp/tools'):
            app.router.add_route(method,path,handler)
    return app

def sample():
    return {
      'mcp__easy__search_procedures': {'name':'mcp__easy__search_procedures','provider':'mcp-easy','classification':'unknown',
       '_fn':{'description':'Search procedures','parameters':{'type':'object','properties':{'query':{'type':'string','default':'SECRET_DATA'}},'required':['query']}}},
      'mcp__easy__execute_destructive': {'name':'mcp__easy__execute_destructive','provider':'mcp-easy','classification':'unknown',
       '_fn':{'description':'Destructive','parameters':{'type':'object','properties':{}}}},
    }

@pytest.mark.asyncio
async def test_real_http_auth_and_catalog(monkeypatch):
    a=adapter()
    monkeypatch.setattr(a, '_gateway_catalog_snapshot', sample)
    async with TestClient(TestServer(app(a))) as c:
        assert (await c.get('/v1/mcp/tools')).status==401
        assert (await c.get('/v1/mcp/tools',headers={'Authorization':'Bearer wrong'})).status==401
        resp=await c.get('/v1/mcp/tools?query=search',headers={'Authorization':'Bearer real-test-only-key'})
        assert resp.status==200
        data=await resp.json()
        assert data=={'object':'hermes.tools','profile':'default','tools':[{'name':'mcp__easy__search_procedures','provider':'mcp-easy','classification':'unknown'}],'truncated':False}
        resp=await c.get('/v1/mcp/tools/mcp__easy__search_procedures',headers={'Authorization':'Bearer real-test-only-key'})
        assert resp.status==200
        body=await resp.text()
        assert 'SECRET_DATA' not in body and 'default' not in json.loads(body)['tool']['parameters']['properties']['query']
        assert json.loads(body)['tool']['parameters']['required']==['query']
        assert (await c.get('/v1/mcp/tools/no-such-tool',headers={'Authorization':'Bearer real-test-only-key'})).status==404
        assert (await c.post('/v1/mcp/tools/read',headers={'Authorization':'Bearer real-test-only-key'})).status==405

@pytest.mark.asyncio
async def test_explicit_no_key_rejected(monkeypatch):
    a=adapter('')
    monkeypatch.setattr(a,'_gateway_catalog_snapshot',sample)
    async with TestClient(TestServer(app(a))) as c:
        assert (await c.get('/v1/mcp/tools')).status==401

@pytest.mark.asyncio
async def test_limits_and_failure(monkeypatch):
    a=adapter()
    monkeypatch.setattr(a,'_gateway_catalog_snapshot',sample)
    headers={'Authorization':'Bearer real-test-only-key'}
    async with TestClient(TestServer(app(a))) as c:
        assert (await c.get('/v1/mcp/tools?query='+('x'*129),headers=headers)).status==400
        assert (await c.get('/v1/mcp/tools?query=a&query=b',headers=headers)).status==400
        def boom(): raise RuntimeError('not for output')
        monkeypatch.setattr(a,'_gateway_catalog_snapshot',boom)
        resp=await c.get('/v1/mcp/tools',headers=headers)
        assert resp.status==503 and 'not for output' not in await resp.text()

def test_secondary_profile_denied():
    a=adapter()
    token=m._api_request_profile.set('another-profile')
    try:
        assert a._gateway_catalog_authorized() is False
    finally:
        m._api_request_profile.reset(token)

def test_sanitizer_bounds_and_drops_defaults():
    data={'properties':{'password':{'default':'dont-show','type':'string'}},'examples':['dont-show']}
    cleaned=m.APIServerAdapter._gateway_safe_schema(data)
    assert 'dont-show' not in json.dumps(cleaned)
    with pytest.raises(ValueError):
        m.APIServerAdapter._gateway_safe_schema('x'*8193)

@pytest.mark.asyncio
async def test_truncation(monkeypatch):
    a=adapter()
    monkeypatch.setattr(a,'_gateway_catalog_snapshot',lambda:{f'tool_{i:03}':{'name':f'tool_{i:03}','provider':'mcp-source','classification':'unknown','_fn':{}} for i in range(250)})
    async with TestClient(TestServer(app(a))) as c:
        resp=await c.get('/v1/mcp/tools',headers={'Authorization':'Bearer real-test-only-key'})
        data=await resp.json()
        assert len(data['tools'])==200 and data['truncated'] is True
