import test from 'node:test'
import assert from 'node:assert/strict'
import {listIndustryLanes,startIndustryPractice,advanceIndustryPractice,summarizeIndustryPractice} from '../src/runtime/streetverseIndustryPractice.mjs'
test('all twenty-four reusable industry lanes have ordered practice and explicitly noncertified summaries',()=>{
 const lanes=listIndustryLanes();assert.equal(lanes.length,24);assert.equal(new Set(lanes.map(x=>x.id)).size,24)
 for(const lane of lanes){let s=startIndustryPractice('chicago',lane.id);for(const step of lane.steps)s=advanceIndustryPractice(s,step.id);assert.deepEqual(summarizeIndustryPractice(s),{cityId:'chicago',laneId:lane.id,stepsCompleted:4,totalSteps:4,complete:true,selfAttested:true,simulationOnly:true,professionalCertification:false,realEconomicAuthority:false});assert.throws(()=>advanceIndustryPractice(s,'step-4'))}
})
test('rejects unknown industries, invalid city, skipped or repeated steps and invalid progress',()=>{
 assert.throws(()=>startIndustryPractice('chicago','constructor'));assert.throws(()=>startIndustryPractice('../private','freight'))
 const s=startIndustryPractice('tampa','freight');assert.throws(()=>advanceIndustryPractice(s,'step-2'))
 const next=advanceIndustryPractice(s,'step-1');assert.throws(()=>advanceIndustryPractice(next,'step-1'));assert.throws(()=>summarizeIndustryPractice({...s,completed:['step-4']}));assert.equal(s.completed.length,0)
})
test('practices remain independent by city and industry',()=>{const a=startIndustryPractice('chicago','freight'),b=startIndustryPractice('tampa','freight');const done=advanceIndustryPractice(a,'step-1');assert.equal(summarizeIndustryPractice(b).stepsCompleted,0);assert.equal(done.cityId,'chicago');assert.equal(b.cityId,'tampa')})

test('hospital, police, jail and court are separate explicit industries',()=>{for(const id of ['hospital','police','jail','court'])assert.equal(startIndustryPractice('chicago',id).laneId,id)})
