import test from 'node:test';
import assert from 'node:assert/strict';
import {PROPERTY_TYPES} from '../amm-omniverse/src/lib/quantum-property-project.mjs';
import {compilePropertyTimeline,propertyStateAt,PROPERTY_TIMELINE_STAGES} from '../amm-omniverse/src/lib/quantum-property-timeline.mjs';
for(const type of PROPERTY_TYPES)test(type+' deterministic reversible timeline',()=>{
 const timeline=compilePropertyTimeline({type,westFloors:5,eastFloors:5,showTransit:false});
 const before=JSON.stringify(timeline);
 let count=0;
 for(let tick=0;tick<PROPERTY_TIMELINE_STAGES.length;tick++){
  const state=propertyStateAt(timeline,tick);
  assert.ok(state.project.parts.length>=count);
  assert.equal(state.stage,PROPERTY_TIMELINE_STAGES[tick]);
  assert.equal(state.publishApproved,false);
  assert.equal(state.physicalFabricationAuthorized,false);
  assert.equal(state.operationalSystemsVerified,false);
  assert.equal(state.conceptualServiceNetworkVisible,tick>=4);
  count=state.project.parts.length;
 }
 assert.equal(propertyStateAt(timeline,0).project.parts.length,0);
 assert.equal(count,timeline.project.parts.length);
 assert.equal(propertyStateAt(timeline,6).maintenanceOverlay,true);
 assert.equal(propertyStateAt(timeline,7).renovationOverlay,true);
 assert.deepEqual(propertyStateAt(timeline,2),propertyStateAt(compilePropertyTimeline({type,westFloors:5,eastFloors:5,showTransit:false}),2));
 assert.equal(JSON.stringify(timeline),before);
});
test('invalid ticks and timeline schema fail closed',()=>{
 const timeline=compilePropertyTimeline();
 for(const tick of [-1,8,.5,NaN,'2'])assert.throws(()=>propertyStateAt(timeline,tick));
 assert.throws(()=>propertyStateAt({},0));
});
