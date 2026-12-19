import test from "node:test";
import assert from "node:assert/strict";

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
}
