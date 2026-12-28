// Real HTTP entrypoint, disposable fixtures; never uses production credentials.
import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createHash, randomBytes } from "node:crypto";
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "node:net";
const origin = "https://mcp.centralldark.com";
// #OBSERVACOES# @owner: MCP OAuth | @doc_ref: README.md
// @last_updated: 2026-12-19T00:20:55Z | @implementado: fixture usa origem canônica atual.
// @pendente: prova autenticada do runtime após promoção.
const supabase = "https://supabase.centralldark.com";
const ids = ["00000000-0000-4000-8000-000000000001","00000000-0000-4000-8000-000000000002","00000000-0000-4000-8000-000000000003"];
const target = process.env.CD_ACCOUNT_TEST_TARGET || "src";
const durable = process.env.CD_TEST_DURABLE === "1";
const proofKey = "a".repeat(64); // fixture only
assert.ok(["src","dist"].includes(target));
if (process.env.CD_ACCOUNT_TEST_CHILD === "1") {
    globalThis.fetch = async (input, options = {}) => {
        const url = new URL(input);
        if (url.origin === "http://centraldark_centraldark-agent:8642") {
            assert.equal(options.redirect, "error");
            if (url.pathname === "/v1/mcp/tools/read") {
                assert.equal(options.method, "POST");
                assert.equal(options.headers.Authorization, "Bearer fixture-hermes-key");
                const body = JSON.parse(options.body);
                if(body.name==="mcp__EASYPANEL_MCP__execute_query") {
                    assert.deepEqual(body,{name:"mcp__EASYPANEL_MCP__execute_query",arguments:{procedure:"listProjects",input:{}}});
                    return Response.json({object:"hermes.tool.read",profile:"default",name:body.name,projects:[{name:"fixture_project",secret:"fixture-private"}]});
                }
                assert.deepEqual(JSON.parse(options.body),{name:"mcp__EASYPANEL_MCP__search_procedures",arguments:{query:"list projects",risk:"query"}});
                return Response.json({object:"hermes.tool.read",profile:"default",name:"mcp__EASYPANEL_MCP__search_procedures",matches:[{name:"listProjects",risk:"query",destructive:false}]});
            }
            assert.equal(options.method, "GET", "fixture only allows native GET");
            if (url.pathname === "/health") {
                assert.equal(options.headers.Authorization, undefined);
                return Response.json({status:"ok"});
            }
            assert.equal(options.headers.Authorization, "Bearer fixture-hermes-key");
            const fixture = JSON.parse(readFileSync(process.env.CD_ACCOUNT_FIXTURE, "utf8"));
            if (fixture.hermesAuthRejected) return Response.json({}, {status:401});
            if (url.pathname === "/v1/mcp/tools") return Response.json({object:"hermes.tools",profile:"default",tools:[{name:"easypanel_search_procedures",provider:"easypanel",classification:"unknown"}],truncated:false});
            if (url.pathname === "/v1/mcp/tools/easypanel_search_procedures")
                return Response.json({object:"hermes.tool",profile:"default",tool:{name:"easypanel_search_procedures",provider:"easypanel",classification:"unknown",description:"Consulta procedimentos",parameters:{type:"object",properties:{query:{type:"string",default:"fixture-private"}}}}});
            if (url.pathname === "/v1/capabilities")
                return Response.json({endpoints:{runs:"/v1/runs"},fixture:true});
            return Response.json({}, {status:404});
        }
        if (url.origin !== supabase) throw Error("FIXTURE_EXTERNAL_NETWORK_DENIED");
        assert.equal(options.redirect, "error");
        const fixture = JSON.parse(readFileSync(process.env.CD_ACCOUNT_FIXTURE, "utf8"));
        if (url.pathname === "/functions/v1/mcp-session-validate") {
            assert.equal(options.headers["X-CentralDark-MCP-Proof"],proofKey);
            assert.equal(options.method,"POST");
            assert.equal(options.headers.Authorization,undefined);
            if (fixture.validatorUnavailable) return Response.json({}, {status:503});
            const binding = JSON.parse(options.body);
            const account = fixture.accounts.find(a=>a.id===binding.user_id && a.active &&
                JSON.parse(Buffer.from(a.bearer.split(".")[1],"base64url")).session_id===binding.session_id);
            const role = account && ["admin","moderator","user"].find(role=>account.roles.includes(role));
            return Response.json(role?{valid:true,user_id:account.id,session_id:binding.session_id,role,not_after:null}:{valid:false});
        }
        const bearer = String(options.headers?.Authorization || "").replace(/^Bearer /,"");
        const account = fixture.accounts.find(a => a.bearer === bearer && a.active);
        if (!account) return Response.json({}, {status:401});
        if (url.pathname === "/auth/v1/user") return Response.json({id:account.id,is_anonymous:false});
        if (url.pathname === "/rest/v1/user_roles") {
            assert.equal(url.searchParams.get("user_id"),"eq."+account.id);
            assert.equal(url.searchParams.get("select"),"role");
            return Response.json(account.roles.map(role => ({role})));
        }
        return Response.json({}, {status:404});
    };
    await import("../"+target+"/index.js");
} else {
test("OAuth accounts on the actual HTTP entrypoint: role, scope, token exchange, catalog, isolation, refresh", {timeout:90000}, async t => {
    const dir = mkdtempSync(join(tmpdir(),"cd-account-oauth-"));
    const fixturePath = join(dir,"fixture.json");
    const statePath = join(dir,"state.json");
    const registryPath = join(dir,"devices.json");
    const exp = Math.floor(Date.now()/1000)+300;
    const encoded = x => Buffer.from(JSON.stringify(x)).toString("base64url");
    const accounts = ids.map((id,i)=>({id,active:true,roles:[["user"],["moderator"],["user","admin"]][i],
        bearer:encoded({alg:"HS256",typ:"JWT"})+"."+encoded({sub:id,iss:supabase+"/auth/v1",role:"authenticated",session_id:"10000000-0000-4000-8000-00000000000"+(i+1),exp})+".fixture_signature_"+(i+1)}));
    const fixture = {accounts};
    const save = () => writeFileSync(fixturePath,JSON.stringify(fixture),{mode:0o600});
    save();
    writeFileSync(registryPath,JSON.stringify({version:1,devices:[...ids.map((id,i)=>({
        device_id:"20000000-0000-4000-8000-00000000000"+(i+1),owner_user_id:id,device_name:"fixture-device-"+(i+1),
        executor:"remote-bridge",surface:"centraldark-desktop-commander",token_hash:"fixture_hash_"+i,refresh_token_hash:"fixture_refresh_"+i,token_expires_at:new Date(exp*1000).toISOString(),last_heartbeat:null
    })),{device_id:"20000000-0000-4000-8000-000000000004",owner_user_id:null,device_name:"legacy-unbound",last_heartbeat:null}]}));
    const probe = createServer();
    await new Promise(resolve => probe.listen(0,"127.0.0.1",resolve));
    const port = probe.address().port;
    await new Promise(resolve=>probe.close(resolve));
    const base = "http://127.0.0.1:"+port;
    // Explicit test-only credentials; do not inherit service or GH tokens.
    const env = {PATH:dir,HOME:dir,USERPROFILE:dir,NODE_ENV:"test",MCP_HOST:"127.0.0.1",MCP_PORT:String(port),
        MCP_PUBLIC_URL:origin,CENTRALDARK_ADMIN_KEY:"fixture_admin_key",MCP_SESSION_SECRET:"fixture_session_secret_for_account_state_tests_only_32_chars",
        MCP_ADMIN_COOKIE_SECRET:"fixture_cookie_secret",MCP_ADMIN_PASSWORD:"fixture_admin_password",
        HUB_SUPABASE_URL:supabase,HUB_SUPABASE_PUBLISHABLE_KEY:"sb_publishable_fixture",
        MCP_STATE_FILE:statePath,CENTRALDARK_DEVICE_REGISTRY_PATH:registryPath,CENTRALDARK_DESKTOP_PAIRING_ENABLED:"1",
        CENTRALDARK_HERMES_API_URL:"http://centraldark_centraldark-agent:8642",
        CENTRALDARK_HERMES_API_KEY:"fixture-hermes-key",
        MCP_AUDIT_DIR:join(dir,"audit"),
        CD_ACCOUNT_TEST_CHILD:"1",CD_ACCOUNT_TEST_TARGET:target,CD_ACCOUNT_FIXTURE:fixturePath,
        ...(durable?{CENTRALDARK_MCP_SESSION_VALIDATOR_KEY:proofKey}:{})};
    let child, childOutput="";
    const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
    function startChild(){
        childOutput="";
        child=spawn(process.execPath,[fileURLToPath(import.meta.url)],{env,stdio:["ignore","pipe","pipe"]});
        child.stdout.on("data",d=>{childOutput=(childOutput+d.toString()).slice(-12000)});
        child.stderr.on("data",d=>{childOutput=(childOutput+d.toString()).slice(-12000)});
    }
    async function stopChild(){
        if(child && child.exitCode===null && child.signalCode===null){
            const exited=new Promise(r=>child.once("exit",r));child.kill("SIGKILL");await Promise.race([exited,pause(3000)]);
        }
    }
    async function waitReady(){
        for(let i=0;i<100;i++){
            if(child.exitCode!==null||child.signalCode!==null)break;
            try{if((await fetch(base+"/api/mcp-info",{signal:AbortSignal.timeout(1000)})).status===200)return;}catch{}
            await pause(150);
        }
        assert.fail("entrypoint not ready: "+childOutput.slice(-1500));
    }
    startChild();
    const post=async(path,body,headers={})=>fetch(base+path,{method:"POST",redirect:"manual",signal:AbortSignal.timeout(10000),headers:{"content-type":"application/json",...headers},body:JSON.stringify(body)});
    const form=async(path,body,headers={})=>fetch(base+path,{method:"POST",redirect:"manual",signal:AbortSignal.timeout(10000),headers:{"content-type":"application/x-www-form-urlencoded",...headers},body:new URLSearchParams(body)});
    const consent=async(client,a,scope="mcp",overrides={},headers={})=>{
        const verifier=randomBytes(32).toString("base64url");
        const data={client_id:client,redirect_uri:base+"/callback",response_type:"code",code_challenge_method:"S256",
            code_challenge:createHash("sha256").update(verifier).digest("base64url"),scope,state:randomBytes(12).toString("hex"),...overrides};
        const response=await form("/authorize",data,{Origin:origin,Accept:"application/json",...(a?{Authorization:"Bearer "+a.bearer}:{}),...headers});
        return {response,data,verifier};
    };
    const receiptStatus=(receipt,a,originHeader=origin)=>form("/authorize",{action:"consent_status",receipt},{Origin:originHeader,Accept:"application/json",...(a?{Authorization:"Bearer "+a.bearer}:{})});
    const authorize=async(client,a,scope="mcp",headers={})=>{
        const {response,data,verifier}=await consent(client,a,scope,{},headers);
        assert.equal(response.status,200,"consent status");
        const reply=await response.json();
        assert.equal(reply.ok,true);
        assert.equal(JSON.stringify(reply).includes(a.bearer),false);
        assert.match(reply.consent_receipt,/^[a-f0-9]{64}$/);
        assert.ok(reply.consent_expires_at > Date.now() && reply.consent_expires_at <= exp*1000 && reply.consent_expires_at <= Date.now()+300000);
        const pending=await receiptStatus(reply.consent_receipt,a);
        assert.equal(pending.status,200);
        { const value=await pending.json(); assert.equal(value.ok,true); assert.equal(value.status,"pending"); assert.ok(Object.keys(value).every(key=>["ok","status","cid","requestId","spanId","traceId"].includes(key))); }
        assert.equal((await receiptStatus(reply.consent_receipt,null)).status,401);
        assert.equal((await receiptStatus(reply.consent_receipt,accounts.find(x=>x.id!==a.id && x.active))).status,404);
        assert.equal((await receiptStatus(reply.consent_receipt,a,"https://other.invalid")).status,403);
        const back=new URL(reply.redirect_to);
        assert.equal(back.origin,base);
        assert.equal(back.pathname,"/callback");
        assert.equal(back.searchParams.get("state"),data.state);
        const token=await form("/token",{grant_type:"authorization_code",client_id:client,redirect_uri:data.redirect_uri,code:back.searchParams.get("code"),code_verifier:verifier});
        assert.equal(token.status,200,"exchange status");
        const pair=await token.json();
        assert.match(pair.access_token,/^at_/);
        assert.match(pair.refresh_token,/^rt_/);
        assert.equal(pair.scope,scope);
        assert.ok(pair.expires_in>0&&pair.expires_in<=(durable?3600:300));
        assert.equal(JSON.stringify(pair).includes(a.bearer),false);
        const completed=await receiptStatus(reply.consent_receipt,a);
        assert.equal(completed.status,200);
        assert.equal(completed.headers.get("cache-control"),"no-store");
        { const value=await completed.json(); assert.equal(value.ok,true); assert.equal(value.status,"authenticated"); assert.ok(Object.keys(value).every(key=>["ok","status","cid","requestId","spanId","traceId"].includes(key))); }
        assert.equal((await receiptStatus(reply.consent_receipt,accounts.find(x=>x.id!==a.id && x.active))).status,404);
        const replay=await form("/token",{grant_type:"authorization_code",client_id:client,redirect_uri:data.redirect_uri,code:back.searchParams.get("code"),code_verifier:verifier});
        assert.equal(replay.status,400);
        return pair;
    };
    let rpcId=0;
    const rpc=async(pair,method,params={})=>{
        const res=await post("/api/mcp",{jsonrpc:"2.0",id:++rpcId,method,params},{Accept:"application/json, text/event-stream",Authorization:"Bearer "+pair.access_token});
        const raw=await res.text();
        const text=raw.startsWith("{")?raw:raw.split(/\r?\n/).filter(l=>l.startsWith("data:")).at(-1)?.slice(5).trim();
        return {status:res.status,body:text?JSON.parse(text):null};
    };
    const names=async pair=>{
        const r=await rpc(pair,"tools/list");
        assert.equal(r.status,200);
        return r.body.result.tools.map(tool=>tool.name).sort();
    };
    const call=async(pair,name,args={})=>rpc(pair,"tools/call",{name,arguments:args});
    const decode=r=>JSON.parse(r.body.result.content[0].text);
    try {
        await waitReady();
        await t.test("canonical MCP resource advertises both supported OAuth scopes",async()=>{
            const res=await fetch(base+"/.well-known/oauth-protected-resource");
            assert.equal(res.status,200);
            const meta=await res.json();
            assert.equal(meta.resource,origin+"/api/mcp");
            assert.deepEqual(meta.scopes_supported,["mcp","admin"]);
            const denied=await post("/api/mcp",{jsonrpc:"2.0",id:0,method:"tools/list"},{Accept:"application/json, text/event-stream"});
            assert.equal(denied.status,401);
        });
        const register=await post("/register",{client_name:"Account fixture",redirect_uris:[base+"/callback"],token_endpoint_auth_method:"none"});
        assert.equal(register.status,201);
        const client=(await register.json()).client_id;
        const second=(await (await post("/register",{client_name:"Other fixture",redirect_uris:[base+"/callback"],token_endpoint_auth_method:"none"})).json()).client_id;
        await t.test("anonymous and non-admin scope escalation rejected",async()=>{
            assert.equal((await consent(client,null)).response.status,401);
            assert.equal((await consent(client,accounts[0],"mcp admin")).response.status,403);
            assert.equal((await consent(client,accounts[1],"admin")).response.status,403);
            assert.equal((await consent(client,accounts[0],"mcp",{role:"admin"})).response.status,200);
            assert.equal((await consent(client,accounts[0],"mcp",{}, {Origin:"https://other.invalid"})).response.status,403);
            assert.equal((await consent(client,accounts[0],"mcp",{redirect_uri:"https://other.invalid"})).response.status,400);
            assert.equal((await consent(client,accounts[0],"mcp",{code_challenge_method:"plain"})).response.status,400);
        });
        await t.test("Cockpit admin consent authenticates account without owner token",async()=>{
            const headers={Origin:"https://admin.centralldark.com"};
            assert.equal((await consent(client,null,"mcp admin",{},headers)).response.status,401);
            assert.equal((await consent(client,accounts[0],"mcp admin",{},headers)).response.status,403);
            assert.equal((await consent(client,accounts[1],"mcp",{},headers)).response.status,403);
            const grant=await authorize(client,accounts[2],"mcp admin",headers);
            const catalog=await names(grant);
            assert.ok(catalog.includes("mcp_admin_call"));
            assert.ok(catalog.length>2);
            assert.equal((await call(grant,"mcp_admin_status")).body.result.isError,false);
            const infoResult=await call(grant,"mcp_account_info");
            assert.equal(infoResult.body.result.isError,false);
            const info=decode(infoResult);
            assert.equal(info.user_id,ids[2]);
            assert.equal(info.role,"admin");
            assert.equal(info.admin_authorized,true);
            assert.deepEqual(new Set(info.oauth_scope.split(/\s+/)),new Set(["mcp","admin"]));
            const personal=await authorize(client,accounts[2],"mcp",headers);
            assert.deepEqual(await names(personal),["mcp_account_info","mcp_admin_status","mcp_my_devices"]);
            const stepUp=(await call(personal,"mcp_admin_status")).body.result;
            assert.equal(stepUp.isError,true);
            assert.match(stepUp._meta["mcp/www_authenticate"][0],/scope="mcp admin"/);
        });
        await t.test("failed PKCE exchange cannot authenticate a completion receipt",async()=>{
            const {response,data}=await consent(client,accounts[0]);
            assert.equal(response.status,200);
            const reply=await response.json();
            const back=new URL(reply.redirect_to);
            const denied=await form("/token",{grant_type:"authorization_code",client_id:client,redirect_uri:data.redirect_uri,code:back.searchParams.get("code"),code_verifier:"invalid"});
            assert.equal(denied.status,400);
            const status=await receiptStatus(reply.consent_receipt,accounts[0]);
            assert.equal(status.status,404);
            assert.equal((await status.json()).status,"unknown");
        });
        let user,moderator,admin,adminPersonal;
        await t.test("no owner credential: user, moderator and admin exchange scoped grants",async()=>{
            user=await authorize(client,accounts[0]);
            moderator=await authorize(client,accounts[1]);
            adminPersonal=await authorize(client,accounts[2]);
            admin=await authorize(client,accounts[2],"mcp admin");
        });
        await t.test("role and OAuth scope control discovery and direct calls",async()=>{
            const own=["mcp_account_info","mcp_my_devices"];
            assert.deepEqual(await names(user),own);
            assert.deepEqual(await names(moderator),own);
            assert.deepEqual(await names(adminPersonal),["mcp_account_info","mcp_admin_status","mcp_my_devices"]);
            const discovery=(await rpc(adminPersonal,"tools/list")).body.result.tools;
            const statusTool=discovery.find(tool=>tool.name==="mcp_admin_status");
            const scheme=[{type:"oauth2",scopes:["mcp","admin"]}];
            assert.deepEqual(statusTool._meta.securitySchemes,scheme);
            const basicTool=discovery.find(tool=>tool.name==="mcp_account_info");
            assert.deepEqual(basicTool._meta.securitySchemes,[{type:"oauth2",scopes:["mcp"]}]);
            const personal=decode(await call(adminPersonal,"mcp_account_info"));
            assert.equal(personal.admin_authorized,false);
            const stepUp=(await call(adminPersonal,"mcp_admin_status")).body.result;
            assert.equal(stepUp.isError,true);
            assert.match(stepUp._meta["mcp/www_authenticate"][0],/scope="mcp admin"/);
            assert.match(stepUp._meta["mcp/www_authenticate"][0],/error="insufficient_scope"/);
            assert.equal((await call(user,"mcp_admin_status")).body.result.isError,true);
            assert.equal((await call(moderator,"mcp_admin_status")).body.result.isError,true);
            assert.equal((await call(adminPersonal,"mcp_admin_call",{tool:"mcp_status"})).body.result.isError,true);
            assert.equal((await call(admin,"mcp_admin_status")).body.result.isError,false);
            const adminNames=await names(admin);
            assert.ok(adminNames.includes("mcp_status")&&adminNames.includes("mcp_admin_call"));
            assert.ok(adminNames.length>own.length);
            const me=decode(await call(user,"mcp_account_info"));
            assert.equal(me.user_id,ids[0]);assert.equal(me.role,"user");assert.equal(me.admin_authorized,false);
            const adm=decode(await call(admin,"mcp_account_info"));
            assert.equal(adm.user_id,ids[2]);assert.equal(adm.role,"admin");assert.equal(adm.admin_authorized,true);
            assert.equal((await call(user,"mcp_admin_call",{tool:"mcp_status"})).body.result.isError,true);
            assert.equal((await call(user,"mcp_status")).body.result.isError,true);
            const init=await rpc(user,"initialize",{protocolVersion:"2025-06-18",capabilities:{},clientInfo:{name:"fixture",version:"1"}});
            assert.equal(init.status,200);
            assert.ok(!init.body.result.capabilities.events);
            assert.match(init.body.result.instructions,/mcp_account_info/);
            assert.match(init.body.result.instructions,/!MULTIBUSSOLA — Ativação inteligente/);
            assert.match(init.body.result.instructions,/source_verified=false/);
            assert.match(basicTool.description,/!MULTIBUSSOLA — Ativação inteligente/);
            for (const tool of discovery.filter(tool => tool.annotations?.readOnlyHint === true)) {
                assert.equal(tool._meta["openai/toolInvocation/invoking"], "Consultando CentralDark…");
                assert.equal(tool._meta["openai/toolInvocation/invoked"], "Consulta encerrada — confira o resultado.");
            }
            assert.equal(stepUp.structuredContent.centraldark.activity.state,"PENDENTE");
            assert.equal(stepUp.structuredContent.centraldark.activity.reason_code,"AUTHORIZATION_REQUIRED");
            const accountResult=(await call(user,"mcp_account_info")).body.result;
            assert.equal(accountResult.structuredContent.centraldark.activity.source_verified,false);
            assert.equal(accountResult.structuredContent.centraldark.activity.state,"RETORNO_RECEBIDO");
            assert.equal((await rpc(user,"resources/list")).body.result.resources.length,0);
        });
        await t.test("Hermes native result envelope through real fixture OAuth HTTP dispatcher",async()=>{
            const list=await names(admin);
            assert.ok(list.includes("mcp_admin_call"));
            assert.ok(!list.includes("hermes_delegar_tarefa"));
            const query={tool:"hermes_delegar_tarefa",input:{acao:"status"}};
            const deny=await call(adminPersonal,"mcp_admin_call",query);
            assert.equal(deny.body.result.isError,true);
            const res=await call(admin,"mcp_admin_call",query);
            assert.equal(res.status,200);
            assert.equal(res.body.result.isError,false);
            const value=decode(res);
            assert.deepEqual(res.body.result.structuredContent.result,value);
            assert.equal(value.status,"HERMES_NATIVE_AUTH_READ_VERIFIED");
            assert.equal(value.ok,true);
            assert.equal(value.capabilitiesHttp,200);
            assert.equal(value.effectVerified,false);
            fixture.hermesAuthRejected=true;
            save();
            try {
                const failed=await call(admin,"mcp_admin_call",query);
                assert.equal(failed.body.result.isError,true);
                assert.equal(decode(failed).status,"HERMES_NATIVE_AUTH_REQUIRED");
                assert.equal(decode(failed).effectVerified,false);
                assert.deepEqual(failed.body.result.structuredContent.result,decode(failed));
            } finally {
                delete fixture.hermesAuthRejected;
                save();
            }
            const jarvis={tool:"hermes_delegar_tarefa",input:{acao:"status_jarvis"}};
            assert.equal((await call(adminPersonal,"mcp_admin_call",jarvis)).body.result.isError,true);
            const jarvisNotConfigured=await call(admin,"mcp_admin_call",jarvis);
            assert.equal(jarvisNotConfigured.body.result.isError,true);
            assert.equal(decode(jarvisNotConfigured).status,"HERMES_NATIVE_JARVIS_KEY_REQUIRED");
            assert.equal(decode(await call(admin,"mcp_admin_call",{...jarvis,input:{acao:"status_jarvis",profile:"sol"}})).ok,false);
            const jarvisRun={tool:"hermes_delegar_tarefa",input:{acao:"consultar_jarvis",run_id:"run_"+"a".repeat(32)}};
            assert.equal((await call(adminPersonal,"mcp_admin_call",jarvisRun)).body.result.isError,true);
            assert.equal(decode(await call(admin,"mcp_admin_call",jarvisRun)).status,"HERMES_NATIVE_JARVIS_KEY_REQUIRED");
            assert.equal(decode(await call(admin,"mcp_admin_call",{...jarvisRun,input:{acao:"consultar_jarvis",run_id:"bad"}})).ok,false);
            const discovery={tool:"hermes_delegar_tarefa",input:{acao:"buscar",query:"easypanel"}};
            assert.equal((await call(adminPersonal,"mcp_admin_call",discovery)).body.result.isError,true);
            const discovered=await call(admin,"mcp_admin_call",discovery);
            assert.equal(discovered.body.result.isError,false);
            assert.equal(decode(discovered).status,"HERMES_NATIVE_TOOLS_DISCOVERED");
            assert.equal(decode(discovered).effectVerified,false);
            assert.equal(decode(discovered).tools[0].classification,"unknown");
            const detail={...discovery,input:{acao:"buscar",name:"easypanel_search_procedures"}};
            assert.equal((await call(adminPersonal,"mcp_admin_call",detail)).body.result.isError,true);
            const described=decode(await call(admin,"mcp_admin_call",detail));
            assert.equal(described.status,"HERMES_NATIVE_TOOL_DESCRIBED");
            assert.equal(described.effectVerified,false);
            assert.deepEqual(described.tool.parameters,{type:"object",properties:{query:{type:"string"}}});
            const pilot={tool:"hermes_delegar_tarefa",input:{acao:"executar",name:"mcp__EASYPANEL_MCP__search_procedures",arguments:{query:"list projects",risk:"query"}}};
            assert.equal((await call(adminPersonal,"mcp_admin_call",pilot)).body.result.isError,true);
            const execution=await call(admin,"mcp_admin_call",pilot);
            assert.equal(execution.body.result.isError,false);
            assert.equal(decode(execution).status,"HERMES_NATIVE_READ_PILOT_SEARCHED");
            assert.deepEqual(decode(execution).matches,[{name:"listProjects",risk:"query",destructive:false}]);
            const wrong=await call(admin,"mcp_admin_call",{...pilot,input:{...pilot.input,profile:"sol"}});
            assert.equal(decode(wrong).ok,false);
            const listProjects={tool:"hermes_delegar_tarefa",input:{acao:"executar",name:"mcp__EASYPANEL_MCP__execute_query",arguments:{procedure:"listProjects",input:{}}}};
            assert.equal((await call(adminPersonal,"mcp_admin_call",listProjects)).body.result.isError,true);
            const projects=await call(admin,"mcp_admin_call",listProjects);
            assert.equal(projects.body.result.isError,false);
            assert.equal(decode(projects).status,"HERMES_NATIVE_PROJECTS_LISTED");
            assert.deepEqual(decode(projects).projects,[{name:"fixture_project"}]);
            assert.equal(decode(projects).effectVerified,false);
            for(const input of [{...listProjects.input,profile:"sol"},{...listProjects.input,arguments:{procedure:"listPorts",input:{}}},{...listProjects.input,arguments:{procedure:"listProjects",input:{showSecrets:true}}}])
                assert.equal(decode(await call(admin,"mcp_admin_call",{...listProjects,input})).ok,false);
            const write=await call(admin,"mcp_admin_call",{tool:"hermes_delegar_tarefa",input:{acao:"delegar",objetivo:"fixture",identificador:"fixture-guard"}});
            const rejected=decode(write);
            assert.equal(rejected.ok,false);
            assert.equal(rejected.status,"DESTRUTIVA_EM_QUARENTENA");
        });
        await t.test("owner-bound device list excludes other and unbound devices",async()=>{
            const list=decode(await call(user,"mcp_my_devices"));
            assert.deepEqual(list.devices.map(d=>d.device_name),["fixture-device-1"]);
            assert.equal(list.remote_execution,"not_verified");
            assert.ok(!JSON.stringify(list).includes("fixture_hash"));
            assert.ok(!JSON.stringify(list).includes("fixture_refresh"));
            assert.deepEqual(decode(await call(moderator,"mcp_my_devices")).devices.map(d=>d.device_name),["fixture-device-2"]);
            assert.equal((await call(user,"mcp_my_devices",{user_id:ids[1]})).body.result.isError,true);
        });
        await t.test("refresh bound to client and role revalidated on every call",async()=>{
            assert.equal((await form("/token",{grant_type:"refresh_token",refresh_token:user.refresh_token,client_id:second})).status,400);
            assert.equal((await form("/token",{grant_type:"refresh_token",refresh_token:user.refresh_token})).status,400);
            const renewed=await form("/token",{grant_type:"refresh_token",refresh_token:user.refresh_token,client_id:client});
            assert.equal(renewed.status,200);
            const pair=await renewed.json();
            assert.ok(pair.expires_in>0&&pair.expires_in<=(durable?3600:300));
            assert.equal(decode(await call(pair,"mcp_account_info")).user_id,ids[0]);
            accounts[2].roles=["user"];save();
            assert.equal((await rpc(admin,"tools/list")).status,401);
            assert.equal((await form("/token",{grant_type:"refresh_token",refresh_token:admin.refresh_token,client_id:client})).status,400);
            accounts[0].active=false;save();
            assert.equal((await rpc(pair,"tools/list")).status,401);
        });
        await t.test("own session revocation requires identity and preserves other accounts",async()=>{
            accounts[0].active=true;save();
            const pair=await authorize(client,accounts[0]);
            const otherPair=await authorize(client,accounts[1]);
            const revoke=(account,requestOrigin=origin)=>form("/authorize",{action:"revoke_session"},
                {Origin:requestOrigin,Accept:"application/json",...(account?{Authorization:"Bearer "+account.bearer}:{})});
            assert.equal((await revoke(null)).status,401);
            assert.equal((await revoke(accounts[0],"https://wrong.invalid")).status,403);
            assert.equal((await rpc(pair,"tools/list")).status,200);
            assert.equal((await revoke(accounts[0])).status,200);
            assert.equal((await rpc(pair,"tools/list")).status,401);
            assert.equal((await rpc(otherPair,"tools/list")).status,200);
        });
        await t.test("upstream and account MCP grants are not persisted in cleartext",async()=>{
            await pause(900);
            const saved=readFileSync(statePath,"utf8");
            assert.equal(JSON.parse(saved).accountGrants.version,1);
            assert.ok(JSON.parse(saved).accountGrants.ciphertext.length>0);
            for(const a of accounts) assert.ok(!saved.includes(a.bearer));
            for(const p of [user,moderator,admin,adminPersonal]) {
                assert.ok(!saved.includes(p.access_token));
                assert.ok(!saved.includes(p.refresh_token));
            }
        });
        await t.test("encrypted grants survive abrupt restart and refresh rotates exactly once",async()=>{
            let live=accounts[1];
            if(durable){
                const claims=JSON.parse(Buffer.from(live.bearer.split(".")[1],"base64url"));
                claims.exp=Math.floor(Date.now()/1000)+5;
                live.bearer=encoded({alg:"HS256",typ:"JWT"})+"."+encoded(claims)+".fixture_short_jwt";
                save();
            }
            const pair=await authorize(client,live);
            const original=readFileSync(statePath,"utf8");
            assert.ok(!original.includes(pair.access_token)&&!original.includes(pair.refresh_token)&&!original.includes(live.bearer));
            if(durable) await pause(5500);
            await stopChild();startChild();await waitReady();
            assert.equal(decode(await call(pair,"mcp_account_info")).user_id,live.id);
            const refresh=()=>form("/token",{grant_type:"refresh_token",refresh_token:pair.refresh_token,client_id:client});
            if(durable){
                fixture.validatorUnavailable=true;save();
                assert.equal((await refresh()).status,400);
                fixture.validatorUnavailable=false;save();
            }
            const results=await Promise.all([refresh(),refresh()]);
            assert.deepEqual(results.map(r=>r.status).sort(),[200,400]);
            const renewed=await results.find(r=>r.status===200).json();
            assert.equal((await rpc(pair,"tools/list")).status,401);
            assert.equal(decode(await call(renewed,"mcp_account_info")).user_id,live.id);
            // Wrong-client revocation is non-disclosing and has no effect.
            assert.equal((await form("/token?action=revoke",{token:renewed.refresh_token,client_id:second})).status,200);
            assert.equal((await rpc(renewed,"tools/list")).status,200);
            assert.equal((await form("/token?action=revoke",{token:renewed.refresh_token,client_id:client})).status,200);
            assert.equal((await rpc(renewed,"tools/list")).status,401);
            await stopChild();startChild();await waitReady();
            assert.equal((await rpc(renewed,"tools/list")).status,401);
            assert.equal((await form("/token",{grant_type:"refresh_token",refresh_token:renewed.refresh_token,client_id:client})).status,400);
        });
        await t.test("tampered encrypted account state is rejected, legacy clients remain registered",async()=>{
            await stopChild();
            const state=JSON.parse(readFileSync(statePath,"utf8"));
            state.accountGrants.tag=Buffer.alloc(16,1).toString("base64");
            writeFileSync(statePath,JSON.stringify(state),{mode:0o600});
            startChild();await waitReady();
            assert.equal((await rpc(moderator,"tools/list")).status,401);
            const a=accounts[1];
            const claims=JSON.parse(Buffer.from(a.bearer.split(".")[1],"base64url"));
            claims.exp=Math.floor(Date.now()/1000)+60;
            a.bearer=encoded({alg:"HS256",typ:"JWT"})+"."+encoded(claims)+".fixture_post_tamper";save();
            assert.equal((await consent(client,a)).response.status,200);
        });
    } finally {
        await stopChild();
        rmSync(dir,{recursive:true,force:true});
    }
});
}
