import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { z } from "zod";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";

const scratch=mkdtempSync(join(tmpdir(),"cd-account-context-"));
process.env.MCP_AUDIT_DIR=join(scratch,"audit");
process.env.MCP_LOG_DIR=join(scratch,"logs");

for (const target of ["src","dist"]) {
  const { verifiedAccountContext } = await import(`../${target}/oauth.js`);
  test(`${target}: contexto preserva somente identidade e sessão verificadas`,()=>{
    const account={account_id:"account",account_role:"admin",account_session_id:"session",
      account_bearer:"secret",account_expires_at:123};
    const context=verifiedAccountContext(account);
    assert.deepEqual(context,{user_id:"account",role:"admin",session_id:"session"});
    assert.equal(Object.isFrozen(context),true);
    assert.equal(JSON.stringify(context).includes("secret"),false);
    assert.equal(account.account_session_id,"session");
  });
  test(`${target}: entrada forjada não altera sessão recebida pelo handler`,async()=>{
    const {buildServer}=await import(`../${target}/mcp-server.js`);
    const account=verifiedAccountContext({account_id:"owner",account_role:"admin",account_session_id:"verified-session"});
    let observed;
    const tool={name:"context_fixture",description:"Fixture",inputSchema:z.object({session_id:z.string()}),
      annotations:{readOnlyHint:true,destructiveHint:false},
      handler:async(input,ctx)=>{observed={input,account:ctx.account};return {content:[{type:"text",text:"ok"}]};}};
    const server=buildServer({admin:true,account,oauthScope:"admin mcp",callerUser:"owner",
      cid:"fixture",authProvenance:"verified_oauth_admin",visibleTools:[tool],callableTools:[tool]});
    const client=new Client({name:"fixture",version:"1"},{capabilities:{}});
    const [clientTransport,serverTransport]=InMemoryTransport.createLinkedPair();
    try {
      await Promise.all([server.connect(serverTransport),client.connect(clientTransport)]);
      await client.callTool({name:"context_fixture",arguments:{session_id:"forged-session"}});
      assert.equal(observed.input.session_id,"forged-session");
      assert.equal(observed.account.session_id,"verified-session");
      assert.equal(observed.account.user_id,"owner");
    } finally {await client.close();await server.close();}
  });
}
