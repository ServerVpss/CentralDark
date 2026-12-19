import assert from 'node:assert/strict';
import test from 'node:test';
import {buildPerceptionPacket,confrontPerceptionEvidence,PERCEPTION_ATTACKS} from './perception-orchestra.mjs';
const fixture = (keys,refs) => PERCEPTION_ATTACKS.map((a,i)=>({
  role:a.id,status:'OK',model:'synthetic',
  finding:{claim:'claim '+i,class:'FACT',evidence_ref:refs[i],independence_key:keys[i],
    recommended_test:'test '+i,material_delta:'delta '+i}
}));
const observe = (items)=>confrontPerceptionEvidence(items);
test('four provenance candidates are not conditional independence proof',()=>{
  const r=observe(fixture(['a','b','c','d'],['1','2','3','4']));
  assert.equal(r.provenance_component_count,4);
  assert.equal(r.effective_independent_count,0);
  assert.equal(r.independence_assessment,'UNVERIFIED');
  assert.equal(r.provenance_candidates_ready,true);
  assert.equal(r.confidence_can_increase,false);
  assert.equal(r.conditional_independence_proven,false);
});
test('shared reference and shared dependency each count once',()=>{
  for (const items of [fixture(['a','b','c','d'],['1','1','1','1']),
    fixture(['a','a','a','a'],['1','2','3','4'])]) {
    const r=observe(items);
    assert.equal(r.provenance_component_count,1);
    assert.equal(r.effective_independent_count,0);
    assert.equal(r.confidence_can_increase,false);
  }
});
test('transitive R8 correlation has one component, not two',()=>{
  const items=fixture(['x','x','y','y'],['r1','r2','r2','r3']);
  for (const order of [items,[...items].reverse(),[items[2],items[0],items[3],items[1]]]) {
    const r=observe(order);
    assert.equal(r.provenance_component_count,1);
    assert.equal(r.effective_independent_count,0);
    assert.equal(r.dependency_components.length,1);
    assert.equal(r.confidence_can_increase,false);
    const p=buildPerceptionPacket({mission:'R8 synthetic regression',results:order});
    assert.equal(p.mutation_allowed,false);
  }
});
test('two disjoint components remain two',()=>{
  const r=observe(fixture(['x','x','y','y'],['1','2','3','4']));
  assert.equal(r.provenance_component_count,2);
  assert.equal(r.effective_independent_count,0);
  assert.equal(r.provenance_candidates_ready,true);
  assert.equal(r.confidence_can_increase,false);
});
test('unknown dependency cannot raise confidence',()=>{
  const r=observe(fixture(['x','y','z','UNKNOWN'],['1','2','3','4']));
  assert.equal(r.provenance_component_count,4);
  assert.equal(r.effective_independent_count,0);
  assert.equal(r.provenance_candidates_ready,false);
  assert.equal(r.confidence_can_increase,false);
  assert.equal(r.unknown_independence_roles.length,1);
  assert.equal(observe(fixture(['UNKNOWN','UNKNOWN','UNKNOWN','UNKNOWN'],['1','2','3','4'])).effective_independent_count,0);
});
test('missing role or unproven finding cannot raise confidence',()=>{
  const items=fixture(['a','b','c','d'],['1','2','3','4']);
  assert.equal(observe(items.slice(0,3)).confidence_can_increase,false);
  items[0].finding.class='UNKNOWN';
  assert.equal(observe(items).confidence_can_increase,false);
});
test('no material changes never authorize mutation',()=>{
  const items=fixture(['a','b','c','d'],['1','2','3','4']);
  for(const item of items)item.finding.material_delta='NO_CHANGE';
  const p=buildPerceptionPacket({mission:'fixture',results:items});
  assert.equal(p.canonical_mutation_slots,0);
  assert.equal(p.mutation_allowed,false);
});
