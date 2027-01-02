import assert from 'node:assert/strict'
import {observedPorts,topArc,wireScreenMetrics} from './source/jarvis-canvas-routing.ts'
const box=(x,y,s=252,h=158)=>({position:{x,y},width:s,height:h})
assert.deepEqual(observedPorts(box(0,0),box(340,0)),{sourceHandle:'out',targetHandle:'in'})
assert.deepEqual(observedPorts(box(0,0),box(680,0)),{sourceHandle:'out-top',targetHandle:'in-top'})
assert.deepEqual(observedPorts(box(340,0),box(0,0)),{sourceHandle:'out-top',targetHandle:'in-top'})
assert.deepEqual(observedPorts(box(0,0),box(340,228)),{sourceHandle:'out-bottom',targetHandle:'in-top'})
assert.deepEqual(observedPorts(box(0,228),box(340,0)),{sourceHandle:'out-top',targetHandle:'in-bottom'})
const [path,x,y]=topArc(0,150,600,150);assert(path.startsWith('M 0,150 C'));assert.equal(x,300);assert(y<150)
console.log('ROUTING 8/8 PASS')

for(const z of [.08,.12,.25,.38,1,1.8]){
 const m=wireScreenMetrics(z,true,true),rest=wireScreenMetrics(z,true,false)
 assert(m.stroke*z>=1.8-1e-8);assert(m.packet*z>=2.8-1e-8);assert(rest.stroke*z>=1.2-1e-8);assert(m.shadow>m.stroke)
}
assert.equal(wireScreenMetrics(.12,false,false).stroke,2)
assert.equal(wireScreenMetrics(.12,true,true).label,false)
assert.equal(wireScreenMetrics(.38,true,true).label,true)
assert.equal(wireScreenMetrics(NaN,true,true).packet,4.2)
console.log('WIRE SCREEN METRICS 28/28 PASS')
