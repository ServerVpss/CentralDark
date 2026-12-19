import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync,readFileSync,writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

for (const target of ["src","dist"]) {
  const {createDevicePairingStore}=await import(`../${target}/device-pairing.js`);
  test(`${target}: token com expiração inválida não autentica`,()=>{
    const dir=mkdtempSync(join(tmpdir(),"device-expiry-"));
    const registryPath=join(dir,"registry.json");
    const store=createDevicePairingStore({registryPath});
    const pair=store.start({deviceName:"fixture"});
    const nonce=store.pendingConsent(pair.pairId).nonce;
    assert.equal(store.approveWeb({pairId:pair.pairId,code:pair.code,nonce,ownerUserId:"owner"}).ok,true);
    const {token}=store.status({pairId:pair.pairId,pairSecret:pair.pairSecret});
    assert.ok(store.authenticateDevice(token));
    const registry=JSON.parse(readFileSync(registryPath,"utf8"));
    for (const expiration of ["not-a-timestamp",null,"","2000-01-01T00:00:00Z"]) {
      registry.devices[0].token_expires_at=expiration;
      writeFileSync(registryPath,JSON.stringify(registry));
      assert.ok(store.authenticateDevice(token)===null);
      assert.equal(store.heartbeat({token}).ok,false);
    }
  });
}
