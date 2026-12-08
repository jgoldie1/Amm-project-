import test from 'node:test'
import assert from 'node:assert/strict'
import {reviewWorldSource,planWorldGrid,planVirtualFlight,WORLD_STAGES} from '../scripts/streetverse-global-grid.mjs'
const h='a'.repeat(64);
const source={url:'https://data.cityofchicago.org/example',provider:'municipal-open-data',googleDerived:false,rightsReviewed:true,privacyReviewed:true,rightsRef:'review',license:'fixture',permissions:{store:true,derive:true,train:false},sha256:h};
const w=(id,priority=1)=>({id,revision:'r1',priority,evidence:{}});
const done=(world,stages=WORLD_STAGES)=>({...world,evidence:Object.fromEntries(stages.map(s=>[s,{state:'passed',revision:world.revision,artifactSha256:h,reviewRef:'fixture'}]))});
test('explicit permissions per use and Google-derived exclusion',()=>{
 assert.equal(reviewWorldSource(source,'derive'),true);assert.equal(reviewWorldSource(source,'train'),false);
 for(const s of [{...source,url:'https://maps.googleapis.com/foo'},{...source,googleDerived:true},{...source,privacyReviewed:false},{...source,rightsReviewed:false}])assert.equal(reviewWorldSource(s,'store'),false)
})
test('priority mode finishes Chicago before other worlds, parallel mode bounded',()=>{
 const worlds=[w('chicago',10),w('tampa',5),w('detroit',1)];
 assert.deepEqual(planWorldGrid({worlds}).jobs.map(j=>j.worldId),['chicago']);
 assert.deepEqual(planWorldGrid({worlds,mode:'parallel'}).jobs.map(j=>j.worldId),['chicago','tampa']);
 assert.deepEqual(planWorldGrid({worlds:[done(worlds[0]),worlds[1]]}).jobs.map(j=>j.worldId),['tampa'])
})
test('review stages block scheduling and old evidence cannot advance revision',()=>{
 const chicago=done(w('chicago',10),['source']);const tampa=w('tampa');
 const p=planWorldGrid({worlds:[chicago,tampa]});assert.equal(p.jobs.length,0);assert.equal(p.waiting[0].reviewRequired,true)
 assert.equal(planWorldGrid({worlds:[{...chicago,revision:'r2'}]}).jobs[0].stage,'source');
 assert.equal(planWorldGrid({worlds:[chicago,tampa],mode:'parallel'}).jobs[0].worldId,'tampa')
})
test('active jobs reserve capacity and stale checkpoints rejected',()=>{
 const worlds=[w('chicago',10),w('tampa',5),w('detroit')];const activeJobs=planWorldGrid({worlds}).jobs;
 assert.deepEqual(planWorldGrid({worlds,mode:'parallel',activeJobs}).jobs.map(j=>j.worldId),['tampa']);
 assert.throws(()=>planWorldGrid({worlds,activeJobs:[{...activeJobs[0],revision:'old'}]}))
})
test('flight only plans a handoff between verified worlds, not continuous flight',()=>{
 const worlds=[done(w('chicago')),w('tampa')];assert.equal(planVirtualFlight({from:'chicago',to:'tampa',worlds}).available,false);
 worlds[1]=done(worlds[1]);const p=planVirtualFlight({from:'chicago',to:'tampa',worlds});assert.equal(p.available,true);assert.equal(p.continuousFlightVerified,false);assert.equal(p.publicationAuthorized,false)
})
