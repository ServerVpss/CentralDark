import assert from 'node:assert/strict'
import {sanitizeManualWires,manualWireId,emptyCanvasLayout,mergeCanvasGeometry,sanitizeLayout,writeCanvasLayout,readCanvasLayout,canvasLayoutKey} from './source/jarvis-canvas-layout.ts'
const wire={source:'dex',target:'ian',sourceHandle:'out-top',targetHandle:'in-bottom'}
assert.deepEqual(sanitizeManualWires([wire]),[wire])
assert.equal(manualWireId(wire),'manual:dex:ian')
assert.deepEqual(sanitizeManualWires([{...wire,target:'dex'}]),[])
assert.deepEqual(sanitizeManualWires([{...wire,sourceHandle:'command'}]),[])
assert.deepEqual(sanitizeManualWires([{...wire,target:'bad:id'}]),[])
assert.deepEqual(sanitizeManualWires([wire,{...wire,source:'ian',target:'dex'}]),[wire])
assert.deepEqual(sanitizeManualWires([{...wire,source:'jarvis',target:'sol'},{...wire,source:'sol',target:'hermes'}]),[])
assert.deepEqual(sanitizeManualWires([{...wire,secret:'private',pulse:'running',delivery:'x'}]),[wire])
const layout=mergeCanvasGeometry(emptyCanvasLayout(),[],undefined,[wire])
assert.deepEqual(mergeCanvasGeometry(layout,[]).manualWires,[wire])
assert.equal(mergeCanvasGeometry(layout,[],undefined,[]).manualWires,undefined)
const m=new Map(),storage={get:(k,f)=>m.get(k)??f,set:(k,v)=>m.set(k,v),remove:k=>m.delete(k)}
assert(writeCanvasLayout(storage,canvasLayoutKey('vps'),layout))
assert.deepEqual(readCanvasLayout(storage,canvasLayoutKey('vps')).manualWires,[wire])
assert.equal(readCanvasLayout(storage,canvasLayoutKey('casa')).manualWires,undefined)
assert.equal(sanitizeLayout({version:1,nodes:{},manualWires:Array.from({length:300},(_,i)=>({...wire,source:'agent'+i}))}).manualWires.length,256)
console.log('MANUAL_WIRES 14/14 PASS')

const {sanitizePortOverrides,portOverrideFor,reconnectPlan}=await import('./source/jarvis-canvas-layout.ts')
const real={source:'jarvis',target:'sol',sourceHandle:'out-left',targetHandle:'in-right'},edge={id:'jarvis-sol',source:'jarvis',target:'sol'}
const known=new Set(['jarvis','sol','hermes','dex','ian'])
assert.deepEqual(sanitizePortOverrides([real]),[real]);assert.deepEqual(sanitizeManualWires([real]),[])
assert.equal(reconnectPlan(edge,real,known,[],true).kind,'ports')
assert.equal(reconnectPlan(edge,{...real,target:'hermes'},known,[],true),undefined)
assert.equal(reconnectPlan(edge,{...real,sourceHandle:'in'},known,[],true),undefined)
assert.deepEqual(portOverrideFor([real],'jarvis','sol'),real)
const marked=sanitizeLayout({version:1,nodes:{},portOverrides:[{...real,secret:'never'}]})
assert.deepEqual(marked.portOverrides,[real]);assert.deepEqual(mergeCanvasGeometry(marked,[]).portOverrides,[real])
assert(writeCanvasLayout(storage,canvasLayoutKey('ports'),marked));assert.deepEqual(readCanvasLayout(storage,canvasLayoutKey('ports')).portOverrides,[real])
assert.equal(readCanvasLayout(storage,canvasLayoutKey('other')).portOverrides,undefined)
const manual={id:'manual:dex:ian',source:'dex',target:'ian'}
const moved={source:'dex',target:'hermes',sourceHandle:'out-left',targetHandle:'in-right'}
assert.equal(reconnectPlan(manual,moved,known,[manual],false).kind,'manual')
assert.equal(reconnectPlan(manual,moved,known,[{source:'hermes',target:'dex'}],false),undefined)
assert.equal(reconnectPlan(manual,{...moved,target:'dex'},known,[],false),undefined)
assert.equal(reconnectPlan(manual,{...moved,target:'unknown'},known,[],false),undefined)
assert.equal(reconnectPlan(manual,{...moved,source:'jarvis',target:'sol'},known,[],false),undefined)
console.log('RECONNECT 16/16 PASS')
