import {setImmediate} from 'node:timers';
import assert from 'node:assert/strict';
import test from 'node:test';
import {createQueueWake} from '../src/components/remoteQueueWake.mjs';
const deferred=()=>{let resolve,reject;const promise=new Promise((a,b)=>{resolve=a;reject=b});return{promise,resolve,reject};};
const tick=()=>new Promise(r=>setImmediate(r));
test('50 wake events share existing refresh and at most one trailing query',async()=>{
 const initial=deferred(),first=deferred(),second=deferred();let calls=0,active=true;
 const wake=createQueueWake(()=>active,()=>initial.promise,()=>[first,second][calls++].promise);
 const task=wake();for(let i=0;i<50;i++)wake();assert.equal(calls,0);
 initial.resolve();await tick();assert.equal(calls,1);
 for(let i=0;i<50;i++)wake();first.resolve();await tick();assert.equal(calls,2);
 for(let i=0;i<50;i++)wake();second.resolve();await task;assert.equal(calls,2);
});
test('scope stopped during existing refresh does not trigger a new request',async()=>{
 const initial=deferred();let active=true,calls=0;const wake=createQueueWake(()=>active,()=>initial.promise,()=>{calls++;});
 const task=wake();active=false;initial.resolve();await task;wake();assert.equal(calls,0);
});
test('failed refresh is not a burst retry; next real wake can recover',async()=>{
 let calls=0;const wake=createQueueWake(()=>true,()=>null,async()=>{if(++calls===1)throw Error('fixture failure');});
 await wake();assert.equal(calls,1);await wake();assert.equal(calls,2);
});
