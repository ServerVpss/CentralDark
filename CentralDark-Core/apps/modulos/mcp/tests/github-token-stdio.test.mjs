import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const folder=process.env.MCP_TEST_TARGET==="dist"?"dist":"src";
const code=fs.readFileSync(folder+'/mcp-server.js','utf8');
const start=code.indexOf('export async function serveStdio(');
const end=code.indexOf('function secureTokenEqual(',start);
assert.ok(start>=0&&end>start);
const exact=code.slice(start,end).replace('export async','async').trim();
let captures=[];
let afterConnect=0;
const env={GITHUB_TOKEN:'canonical-fixture',GH_TOKEN:'ignored-legacy-fixture'};
const context={
  process:{argv:['node','mcp-server.js','--stdio','--admin'],env},
  ALL_TOOLS:[],randomUUID:()=> 'fixture-cid',
  buildServer:opts=>{captures.push(opts);return{connect:async()=>{afterConnect++}}},
  StdioServerTransport:class{},
};
const serve=vm.runInNewContext('('+exact+')',context);
const run=async(args,opts={})=>{context.process.argv=['node','mcp-server.js','--stdio',...args];await serve(opts);return captures.at(-1);};
let result=await run(['--admin']);
assert.equal(result.token,'canonical-fixture');assert.equal(result.admin,true);assert.equal(result.oauthScope,'mcp admin');
assert.equal(result.authProvenance,undefined);
result=await run([]);
assert.equal(result.admin,false);assert.equal(result.token,undefined);
result=await run(['--admin'],{admin:false});
assert.equal(result.token,undefined);assert.equal(result.admin,false);
result=await run([],{admin:true});
assert.equal(result.token,undefined); // explicit admin without trusted flag is not env injection
result=await run(['--admin'],{token:'explicit-fixture'});
assert.equal(result.token,'explicit-fixture');
result=await run(['--admin'],{token:undefined});
assert.ok(Object.hasOwn(result,'token'));assert.equal(result.token,undefined);
result=await run(['--admin'],{token:null});
assert.equal(result.token,null);
result=await run(['--admin'],{account:{role:'reader'},oauthScope:'mcp admin'});
assert.equal(result.token,undefined);
result=await run(['--admin'],{account:{role:'admin'},oauthScope:'mcp'});
assert.equal(result.token,undefined);
result=await run(['--admin'],{account:{role:'admin'},oauthScope:'mcp admin'});
assert.equal(result.token,'canonical-fixture');
delete env.GITHUB_TOKEN;
result=await run(['--admin']);
assert.equal(result.token,undefined); // GH_TOKEN alone does not inject
env.GITHUB_TOKEN='  ';
result=await run(['--admin']);
assert.equal(result.token,undefined);
assert.equal(afterConnect,captures.length);
console.log(folder+': exact serveStdio 12 cases PASS, no server or network, explicit token wins; no token by nonadmin/under-scope, legacy-only rejected; no authProvenance generated');
