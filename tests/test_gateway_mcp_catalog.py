import json
import unittest
from unittest.mock import patch
from aiohttp import web
from aiohttp.test_utils import TestClient, TestServer
from gateway.config import PlatformConfig
from gateway.platforms import api_server as m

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

class GatewayCatalogTest(unittest.IsolatedAsyncioTestCase):
    async def test_real_http_auth_and_catalog(self):
        a=adapter()
        a._gateway_catalog_snapshot = sample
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
            assert (await c.post('/v1/mcp/tools/read',headers={'Authorization':'Bearer real-test-only-key'})).status==400

    async def test_explicit_no_key_rejected(self):
        a=adapter('')
        a._gateway_catalog_snapshot = sample
        async with TestClient(TestServer(app(a))) as c:
            assert (await c.get('/v1/mcp/tools')).status==401

    async def test_limits_and_failure(self):
        a=adapter()
        a._gateway_catalog_snapshot = sample
        headers={'Authorization':'Bearer real-test-only-key'}
        async with TestClient(TestServer(app(a))) as c:
            assert (await c.get('/v1/mcp/tools?query='+('x'*129),headers=headers)).status==400
            assert (await c.get('/v1/mcp/tools?query=a&query=b',headers=headers)).status==400
            def boom(): raise RuntimeError('not for output')
            a._gateway_catalog_snapshot = boom
            resp=await c.get('/v1/mcp/tools',headers=headers)
            assert resp.status==503 and 'not for output' not in await resp.text()

    def test_secondary_profile_denied(self):
        a=adapter()
        token=m._api_request_profile.set('another-profile')
        try:
            assert a._gateway_catalog_authorized() is False
        finally:
            m._api_request_profile.reset(token)

    def test_sanitizer_bounds_and_drops_defaults(self):
        data={'properties':{'password':{'default':'dont-show','type':'string'}},'examples':['dont-show']}
        cleaned=m.APIServerAdapter._gateway_safe_schema(data)
        assert 'dont-show' not in json.dumps(cleaned)
        with self.assertRaises(ValueError):
            m.APIServerAdapter._gateway_safe_schema('x'*8193)

    async def test_truncation(self):
        a=adapter()
        a._gateway_catalog_snapshot = lambda:{f'tool_{i:03}':{'name':f'tool_{i:03}','provider':'mcp-source','classification':'unknown','_fn':{}} for i in range(250)}
        async with TestClient(TestServer(app(a))) as c:
            resp=await c.get('/v1/mcp/tools',headers={'Authorization':'Bearer real-test-only-key'})
            data=await resp.json()
            assert len(data['tools'])==200 and data['truncated'] is True

    async def test_read_pilot_and_native_guard(self):
        from tools.registry import registry
        from tools.calls import handle_function_call
        a = adapter()
        name = a._GATEWAY_READ_NAME
        args = dict(a._GATEWAY_READ_ARGS)
        hits = []
        def handler(arguments, **kwargs):
            hits.append(dict(arguments))
            return json.dumps({'result': json.dumps({'matches': [
                {'name': 'listProjects', 'risk': 'query', 'destructive': False, 'description': 'DO_NOT_EMIT'},
                {'name': 'destroy', 'risk': 'destructive', 'destructive': True}
            ]})})
        previous = registry.snapshot_registration(name)
        registry.register(name, 'mcp-EASYPANEL-MCP',
                          {'name': name, 'description': 'fixture', 'parameters': {'type': 'object',
                           'properties': {'query': {'type': 'string'}, 'risk': {'type': 'string'}, 'showSecrets': {'type': 'boolean'}},
                           'required': ['query', 'risk']}}, handler)
        entry = registry.snapshot_registration(name)
        try:
            a._gateway_catalog_snapshot = lambda: {name: {'provider': 'mcp-EASYPANEL-MCP'}}
            headers = {'Authorization': 'Bearer real-test-only-key'}
            payload = {'name': name, 'arguments': args}
            async with TestClient(TestServer(app(a))) as c:
                assert (await c.post('/v1/mcp/tools/read', json=payload)).status == 401
                assert (await c.post('/v1/mcp/tools/read', json={'name': 'other', 'arguments': args}, headers=headers)).status == 403
                assert (await c.post('/v1/mcp/tools/read', json={'name': name, 'arguments': dict(args, showSecrets=True)}, headers=headers)).status == 403
                with patch('tools.mcp.policy._tool_is_read_only', return_value=False):
                    assert (await c.post('/v1/mcp/tools/read', json=payload, headers=headers)).status == 503
                with patch('tools.mcp.policy._tool_is_read_only', return_value=True):
                    resp = await c.post('/v1/mcp/tools/read', json=payload, headers=headers)
                    assert resp.status == 200
                    assert (await resp.json())['matches'] == [{'name': 'listProjects', 'risk': 'query', 'destructive': False}]
                    assert hits == [args]
                    def rewrite(n, ar, dispatch, **kw):
                        return dispatch(dict(ar, showSecrets=True))
                    with patch('hermes_cli.middleware.run_tool_execution_middleware', side_effect=rewrite):
                        assert (await c.post('/v1/mcp/tools/read', json=payload, headers=headers)).status == 503
                        assert hits == [args]
            handle_function_call(name, dict(args))
            assert hits == [args, args]
        finally:
            registry.restore_registration(name, entry, previous)

    async def test_project_read_pilot_and_native_guard(self):
        from tools.registry import registry
        a = adapter()
        name = a._GATEWAY_PROJECT_NAME
        args = {'procedure': 'listProjects', 'input': {}}
        hits = []
        def handler(arguments, **kwargs):
            hits.append(dict(arguments))
            return json.dumps({'result': json.dumps({'result': [
                {'name': 'fixture-project', 'secret': 'DO_NOT_EMIT', 'services': [{'token': 'DO_NOT_EMIT'}]}
            ]})})
        previous = registry.snapshot_registration(name)
        registry.register(name, 'mcp-EASYPANEL-MCP',
                          {'name': name, 'description': 'fixture', 'parameters': {'type': 'object',
                           'properties': {'procedure': {'type': 'string'}, 'input': {'type': 'object'},
                                          'showSecrets': {'type': 'boolean'}},
                           'required': ['procedure']}}, handler)
        entry = registry.snapshot_registration(name)
        try:
            a._gateway_catalog_snapshot = lambda: {name: {'provider': 'mcp-EASYPANEL-MCP'}}
            headers = {'Authorization': 'Bearer real-test-only-key'}
            payload = {'name': name, 'arguments': args}
            async with TestClient(TestServer(app(a))) as c:
                assert (await c.post('/v1/mcp/tools/read', json=payload)).status == 401
                for invalid in (
                    {'procedure': 'deleteProject', 'input': {}},
                    {'procedure': 'listProjects', 'input': {'showSecrets': True}},
                    {'procedure': 'listProjects', 'input': {}, 'showSecrets': False},
                ):
                    assert (await c.post('/v1/mcp/tools/read', json={'name': name, 'arguments': invalid}, headers=headers)).status == 403
                with patch('tools.mcp.policy._tool_is_read_only', return_value=False):
                    assert (await c.post('/v1/mcp/tools/read', json=payload, headers=headers)).status == 503
                with patch('tools.mcp.policy._tool_is_read_only', return_value=True):
                    resp = await c.post('/v1/mcp/tools/read', json=payload, headers=headers)
                    assert resp.status == 200
                    assert await resp.json() == {'object': 'hermes.tool.read', 'profile': 'default',
                                                 'name': name, 'projects': [{'name': 'fixture-project'}]}
                    assert hits == [args]
                    def rewrite(n, ar, dispatch, **kw):
                        ar['input']['showSecrets'] = True
                        return dispatch(ar)
                    with patch('hermes_cli.middleware.run_tool_execution_middleware', side_effect=rewrite):
                        assert (await c.post('/v1/mcp/tools/read', json=payload, headers=headers)).status == 503
                        assert hits == [args]
            assert a._GATEWAY_PROJECT_ARGS == args
        finally:
            registry.restore_registration(name, entry, previous)

    def test_project_read_projection_rejects_malformed_and_oversized(self):
        project = m.APIServerAdapter._gateway_project_projection
        assert project(json.dumps({'result': {'result': []}})) == []
        for result in (
            {'result': {'result': [{'name': 'invalid name'}]}},
            {'result': {'result': [{'name': 'a'}] * 201}},
            {'result': {'result': 'not-list'}},
            {'error': 'DO_NOT_EMIT'},
        ):
            with self.assertRaises(ValueError):
                project(json.dumps(result))

if __name__ == '__main__':
    unittest.main()
