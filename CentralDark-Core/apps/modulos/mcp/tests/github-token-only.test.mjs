import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
// No native gh binary, no actual credential, no external network.
process.env.PATH='/nonexistent';
let calls=0;
let expected;
globalThis.fetch=async(url,opts)=>{
  calls++;
  assert.match(url,/^https:\/\/api\.github\.com\/repos\/ServerVpss\/CentralDark\/contents\/README\.md$/);
  assert.equal(opts.headers.Authorization,'Bearer '+expected);
  return new Response(JSON.stringify({encoding:'base64', content:'b2s=',size:2}),{status:200});
};
const folder=process.env.MCP_TEST_TARGET==="dist"?"dist":"src";
const { getOwnerToolToken }=await import('../'+folder+'/oauth.js');
const { githubTools }=await import('../'+folder+'/tools/github/github-tools.js');
const read=githubTools.find(t=>t.name==='github_read');
const input={path:'README.md'};
delete process.env.GITHUB_TOKEN; delete process.env.MCP_OWNER_TOOL_TOKEN;
process.env.GH_TOKEN='fake_legacy_only';
assert.equal(getOwnerToolToken(),'');
await assert.rejects(()=>read.handler(input,{}),/Configure GITHUB_TOKEN/);
assert.equal(calls,0);
process.env.GITHUB_TOKEN=expected='fake_canonical_only';
assert.equal(getOwnerToolToken(),expected);
assert.equal(JSON.parse((await read.handler(input,{})).content[0].text).status,'OK');
assert.equal(calls,1);
expected='fake_context';
assert.equal(JSON.parse((await read.handler(input,{token:expected})).content[0].text).status,'OK');
assert.equal(calls,2);
delete process.env.GITHUB_TOKEN;
process.env.MCP_OWNER_TOOL_TOKEN='fake_distinct_owner';
assert.equal(getOwnerToolToken(),'fake_distinct_owner');
await assert.rejects(()=>read.handler(input,{}),/Configure GITHUB_TOKEN/);
assert.equal(calls,2);
// Test exact internal-token resolver body from index without listening on server.
const src=fs.readFileSync(folder+'/index.js','utf8');
const match=src.match(/function getInternalGhToken\(\) \{[\s\S]*?\n\}/);
assert.ok(match);
const resolve=vm.runInNewContext('('+match[0]+')',{process:{env:{GH_TOKEN:'fake_legacy_only'}}});
assert.equal(resolve(),'');
const canonical=vm.runInNewContext('('+match[0]+')',{process:{env:{GITHUB_TOKEN:'fake_canonical',GH_TOKEN:'fake_legacy'}}});
assert.equal(canonical(),'fake_canonical');
for(const f of ['health-deep.js','admin.js','index.js','oauth.js','tools/github/github-tools.js']){
  assert.doesNotMatch(fs.readFileSync(folder+'/'+f,'utf8'),/\bGH_TOKEN\b/);
}
console.log(folder+': legacy-only rejected; canonical read; explicit context retained; distinct owner retained; internal resolver and no legacy lookup pass; mock HTTP calls=2');
