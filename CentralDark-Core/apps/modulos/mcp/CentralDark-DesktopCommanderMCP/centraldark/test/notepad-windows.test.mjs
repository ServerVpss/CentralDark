import {test} from "node:test";
import assert from "node:assert/strict";
import {observeNotepadWindows} from "../notepad-windows.mjs";
import {assessNotepadCompensation} from "../notepad-assessment.mjs";

const env={SystemRoot:"C:\\Windows"};
const data={capturedAt:2000,sessionId:"1",processes:[
  {pid:7,createdAt:1000,sessionId:"1",imagePath:"C:\\Windows\\System32\\notepad.exe"}
],windows:[{hwnd:"42",pid:7}]};
test("inventário local usa PowerShell fixo sem shell e retorna observação parcial",async()=>{
  let command,args,options;
  const out=await observeNotepadWindows({platform:"win32",env,run:async(c,a,o)=>{
    command=c;args=a;options=o;return {stdout:JSON.stringify(data)};
  }});
  assert.equal(command,"C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe");
  assert.ok(args.includes("-EncodedCommand"));assert.equal(options.windowsHide,true);
  assert.equal(out.ok,true);assert.equal(out.complete,false);
  assert.equal(out.windows[0].hwnd,"42");
  assert.equal(assessNotepadCompensation({callId:"aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",before:out}).status,"INCOMPLETE_SNAPSHOT");
});
test("recusa outras plataformas e raiz do Windows insegura",async()=>{
  let calls=0;const run=async()=>{calls++;return {stdout:"{}"};};
  assert.equal((await observeNotepadWindows({platform:"linux",env,run})).status,"WINDOWS_REQUIRED");
  for(const root of ["relative","\\\\server\\share","C:\\Windows\\..\\x","C:\\Windows&calc"])
    assert.equal((await observeNotepadWindows({platform:"win32",env:{SystemRoot:root},run})).status,"WINDOWS_ROOT_INVALID");
  assert.equal(calls,0);
});
test("nega dados inconsistentes ou duplicados",async()=>{
  for(const value of [
    {...data,windows:[{hwnd:"42",pid:999}]},
    {...data,windows:[...data.windows,...data.windows]},
    {...data,processes:[{...data.processes[0],imagePath:"C:\\Windows\\System32\\cmd.exe"}]},
    {...data,processes:[{...data.processes[0],sessionId:"2"}]},
  ]) {
    const r=await observeNotepadWindows({platform:"win32",env,run:async()=>({stdout:JSON.stringify(value)})});
    assert.equal(r.status,"WINDOWS_INVENTORY_INVALID");
  }
});
test("nega erro de execução ou JSON inválido sem expor erro",async()=>{
  for(const run of [async()=>{throw Error("credential fixture");},async()=>({stdout:"not json"})]){
    const r=await observeNotepadWindows({platform:"win32",env,run});
    assert.deepEqual(r,{ok:false,status:"WINDOWS_INVENTORY_UNAVAILABLE"});
  }
});
