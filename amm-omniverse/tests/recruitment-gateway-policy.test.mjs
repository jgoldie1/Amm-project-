import test from 'node:test'
import assert from 'node:assert/strict'
import {recruitmentChecks,recruitmentReleaseEvidence,recruitmentPerformanceProfile} from '../src/recruitmentGatewayPolicy.mjs'
const sha='a'.repeat(40)
const evidence=recruitmentChecks.map(check=>({sha,check,passed:true}))
test('missing, stale and contradictory evidence blocks review',()=>{
 assert.equal(recruitmentReleaseEvidence(sha,[]).eligibleForIndependentReview,false)
 assert.equal(recruitmentReleaseEvidence('b'.repeat(40),evidence).eligibleForIndependentReview,false)
 assert.equal(recruitmentReleaseEvidence(sha,[...evidence,{...evidence[0],passed:false}]).eligibleForIndependentReview,false)
})
test('complete evidence never authorizes live hiring or data transfer',()=>{
 const result=recruitmentReleaseEvidence(sha,evidence)
 assert.equal(result.eligibleForIndependentReview,true)
 for(const key of ['liveApplicationsEnabled','automaticHiring','gameDataTransfer'])assert.equal(result[key],false)
})
test('lag buster profiles remain bounded and never autoload avatars',()=>{
 for(const input of [{saveData:true},{online:false},{reducedMotion:true},{effectiveType:'2g'}]){
 const p=recruitmentPerformanceProfile(input)
 assert.equal(p.mode,'text-first')
 assert.equal(p.pageSize,10)
 assert.equal(p.allowExplicitMediaPreview,false)
 assert.equal(p.avatarAutoload,false)
 assert.equal(p.backgroundPolling,false)
 }
 assert.equal(recruitmentPerformanceProfile().pageSize,25)
})
