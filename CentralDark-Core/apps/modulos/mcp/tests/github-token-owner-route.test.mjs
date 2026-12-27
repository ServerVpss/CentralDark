import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import os from 'node:os';
import test from 'node:test';
const fixture=fs.mkdtempSync(path.join(os.tmpdir(),'fake-gh-'));
test.after(()=>fs.rmSync(fixture,{recursive:true,force:true}));
const marker=path.join(fixture,'calls');
const gh=path.join(fixture,'gh');
fs.writeFileSync(gh,'#!/bin/sh\nprintf x >> "'+marker+'"\nprintf \'{"login":"fixture-stale"}\'\n',{mode:0o700});
process.env.PATH=fixture; // only fake gh; no external CLI
let network=0;
globalThis.fetch=async()=>{network++;throw new Error('unexpected network');};
const folder=process.env.MCP_TEST_TARGET==="dist"?"dist":"src";
const {getOwnerToolToken}=await import('../'+folder+'/oauth.js');
const {GH_CLI_OWNER_MARKER}=await import('../'+folder+'/tools/github/github.js');
process.env.GITHUB_TOKEN='fresh-canonical-fixture';
process.env.GH_TOKEN='ignored-legacy-fixture';
process.env.MCP_OWNER_TOOL_TOKEN='separate-owner-fixture';
assert.equal(getOwnerToolToken(),'fresh-canonical-fixture');
assert.equal(fs.existsSync(marker),false); // fresh canonical beats even working stale CLI
delete process.env.GITHUB_TOKEN;
assert.equal(getOwnerToolToken(),GH_CLI_OWNER_MARKER); // no canonical -> existing native CLI
assert.equal(fs.readFileSync(marker,'utf8'),'x');
process.env.PATH='/nonexistent';
assert.equal(getOwnerToolToken(),'separate-owner-fixture');
delete process.env.MCP_OWNER_TOOL_TOKEN;
assert.equal(getOwnerToolToken(),'');
process.env.PATH=fixture;
process.env.GITHUB_TOKEN='fresh-canonical-fixture';
// Exercise actual resolver implementation, isolated dependencies. No server
// listen, no OAuth database, no writes or real credential.
const src=fs.readFileSync(folder+'/index.js','utf8');
const start=src.indexOf('async function resolveGhToken(req)');
const end=src.indexOf('app.post(["/api/mcp"',start);
assert.ok(start>=0&&end>start);
let grant, account, ownerCalls=0;
const resolve=vm.runInNewContext('('+src.slice(start,end).trim()+')',{
  withCid:()=>({info:()=>{}}),findHeaderCaseInsensitive:()=>null,extractBearer:()=>'fixture-oauth',
  getStateStats:()=>({accessTokens:1}),process:{env:{}},getAccessToken:()=>grant,
  isAccountGrant:(at)=>at.gh_scope==='centraldark-account',
  revalidateAccountGrant:async()=>account,
  getOwnerToolToken:()=>{ownerCalls++;return getOwnerToolToken();},
});
const Req={cid:'fixture',header:()=>''};
const run=async(g,a)=>{grant=g;account=a;return resolve(Req);};
const owner={gh_scope:'owner-admin',gh_login:'centraldark-admin',gh_token:'old-marker',oauth_scope:'mcp admin',expiresAt:Date.now()+100000};
assert.equal((await run(owner,null)).token,'fresh-canonical-fixture');
assert.equal(ownerCalls,1);
for(const ordinary of [
  {...owner,gh_scope:'standard',gh_login:'ordinary',gh_token:'own-oauth-fixture'},
  {...owner,gh_login:'other',gh_token:'other-token'},
  {...owner,gh_scope:'standard',gh_token:'different-scope'}
]){const r=await run(ordinary,null);assert.equal(r.token,ordinary.gh_token);}
assert.equal(ownerCalls,1);
const accountGrant={gh_scope:'centraldark-account',oauth_scope:'mcp admin'};
const admin={account_id:'admin-fixture',account_role:'admin'};
assert.equal((await run(accountGrant,admin)).token,'fresh-canonical-fixture');assert.equal(ownerCalls,2);
assert.equal((await run({...accountGrant,oauth_scope:'mcp'},admin)).token,'');
assert.equal((await run(accountGrant,{account_id:'reader-fixture',account_role:'reader'})).token,'');
assert.ok((await run(accountGrant,null)).error); // revoked/mismatched account remains denied
assert.ok((await run(null,null)).error);
assert.equal(ownerCalls,2);assert.equal(network,0);
assert.equal(fs.readFileSync(marker,'utf8'),'x'); // no extra CLI call after canonical returns
console.log(folder+': fresh canonical wins over stale working CLI, no CLI with canonical, CLI and distinct owner fallback preserved, exact legacy owner/admin selects current token, ordinary OAuth keeps own token, non-admin/under-scoped/revoked/unknown denied owner access, network=0');
