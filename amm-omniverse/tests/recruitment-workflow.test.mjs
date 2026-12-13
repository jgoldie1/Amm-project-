import test from 'node:test'
import assert from 'node:assert/strict'
import {nextRecruitmentStage as next} from '../src/recruitmentWorkflow.mjs'
test('candidate submission and human review lifecycle',()=>{
 assert.equal(next('draft','submit','candidate'),'submitted')
 assert.equal(next('submitted','review','human-recruiter'),'human-review')
 assert.equal(next('human-review','invite','human-recruiter'),'interview')
 assert.equal(next('interview','close','human-recruiter'),'closed')
})
test('automation and unauthorized transitions are denied',()=>{
 for(const actor of ['ai','game','anonymous','candidate'])assert.equal(next('submitted','review',actor),null)
 assert.equal(next('draft','invite','human-recruiter'),null)
 assert.equal(next('unknown','submit','candidate'),null)
})
test('candidate withdrawal is terminal',()=>{
 assert.equal(next('interview','withdraw','candidate'),'withdrawn')
 for(const stage of ['closed','withdrawn'])for(const action of ['submit','review','invite','close','withdraw'])for(const actor of ['candidate','human-recruiter'])assert.equal(next(stage,action,actor),null)
})
