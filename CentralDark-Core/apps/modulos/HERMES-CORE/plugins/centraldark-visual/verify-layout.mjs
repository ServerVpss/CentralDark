import assert from 'node:assert/strict'
import {applyCanvasGeometry,canvasLayoutKey,emptyCanvasLayout,geometryFor,mergeCanvasGeometry,readCanvasLayout,sanitizeLayout,sanitizeViewport,writeCanvasLayout} from './source/jarvis-canvas-layout.ts'
const base={id:'jarvis',position:{x:19,y:-42},width:420,height:290,data:{input:'private-command',output:'private-response',title:'JARVIS'}}
const specialist={id:'ian',position:{x:500,y:120},width:260,height:180,data:{role:'guardrail'}}
let count=0
function test(name,fn){fn();count++;console.log('PASS',name)}
const store=new Map();const storage={get:(k,f)=>store.get(k)??f,set:(k,v)=>store.set(k,v),remove:k=>store.delete(k)}
test('scope keys isolated',()=>assert.notEqual(canvasLayoutKey('vps'),canvasLayoutKey('casa')))
test('positions, dimensions and viewport round trip',()=>{const s=mergeCanvasGeometry(emptyCanvasLayout(),[base,specialist],{x:23,y:-16,zoom:.9});assert(writeCanvasLayout(storage,canvasLayoutKey('vps'),s));const r=readCanvasLayout(storage,canvasLayoutKey('vps'));assert.deepEqual(r,s);assert.deepEqual(applyCanvasGeometry({...base,position:{x:0,y:0},width:220},r).position,base.position);assert.equal(applyCanvasGeometry(base,r).height,290)})
test('scope isolation',()=>assert.deepEqual(readCanvasLayout(storage,canvasLayoutKey('casa')),emptyCanvasLayout()))
test('no chat body, identity metadata or permission persisted',()=>{let s=JSON.stringify(readCanvasLayout(storage,canvasLayoutKey('vps')));for(const x of ['private-command','private-response','guardrail','JARVIS','permission','credential'])assert(!s.includes(x))})
test('partial roster does not discard specialist geometry',()=>{let old=readCanvasLayout(storage,canvasLayoutKey('vps'));let next=mergeCanvasGeometry(old,[{...base,position:{x:2,y:5}}]);assert.deepEqual(geometryFor(next,'ian'),geometryFor(old,'ian'));assert.equal(geometryFor(next,'jarvis').x,2)})
test('collapsed reading state remembers both restoration sizes',()=>{let c=mergeCanvasGeometry(emptyCanvasLayout(),[{...base,width:218,height:38,data:{collapsed:true,reading:true,previous:{width:340,height:210},collapseSize:{width:520,height:390}}}]);let n=applyCanvasGeometry(base,c);assert.equal(n.height,38);assert(n.data.collapsed&&n.data.reading);assert.equal(n.data.collapseSize.width,520);assert.equal(n.data.previous.width,340)})
test('malformed, unknown schema and nonfinite values rejected',()=>{assert.deepEqual(sanitizeLayout({version:2,nodes:{}}),emptyCanvasLayout());assert.deepEqual(sanitizeLayout({version:1,nodes:{jarvis:{x:Infinity,y:0,width:300,height:200}}}),emptyCanvasLayout());assert.equal(sanitizeViewport({x:0,y:0,zoom:999}),undefined)})
test('unknown fields stripped and node count bounded',()=>{const a=Object.fromEntries(Array.from({length:140},(_,i)=>['n'+i,{x:0,y:0,width:252,height:158,secret:'x'}]));const s=sanitizeLayout({version:1,nodes:a,credential:'x'});assert.equal(Object.keys(s.nodes).length,128);assert(!JSON.stringify(s).includes('secret'));assert(!JSON.stringify(s).includes('credential'))})
test('storage unavailable stays in memory',()=>{const fail={get(){throw Error()},set(){throw Error()},remove(){}};assert.deepEqual(readCanvasLayout(fail,'k'),emptyCanvasLayout());assert.equal(writeCanvasLayout(fail,'k',emptyCanvasLayout()),false)})
test('new profile without layout uses default geometry',()=>{assert.equal(applyCanvasGeometry(specialist,emptyCanvasLayout()),specialist)})
console.log('LAYOUT_ASSERTIONS',count)
