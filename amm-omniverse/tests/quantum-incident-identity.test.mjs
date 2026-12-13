import test from 'node:test'
import assert from 'node:assert/strict'
import {incidentIdentity,recommendIncidentAction} from '../api/_lib/quantum-incident-identity.js'
test('recurring failure has stable fingerprint independent of private fields',()=>{
 const a=incidentIdentity({service:'backend',code:'unavailable',customer:'private'})
 const b=incidentIdentity({service:'backend',code:'unavailable'})
 assert.deepEqual(a,b);assert.equal(a.containsCustomerData,false)
 assert.notEqual(a.fingerprint,incidentIdentity({service:'financial',code:'unavailable'}).fingerprint)
})
test('existing open incident recommends update instead of duplicate',()=>{
 const event={service:'backend',code:'unavailable'}
 const first=recommendIncidentAction(event)
 assert.equal(first.action,'open-new')
 const repeated=recommendIncidentAction(event,[first.fingerprint])
 assert.equal(repeated.action,'update-existing');assert.equal(repeated.automaticDeployment,false)
})
test('invalid or arbitrary private classifications fail closed',()=>{
 for(const input of [{service:'unknown',code:'unavailable'},{service:'backend',code:'private customer text'},{}])assert.throws(()=>incidentIdentity(input),TypeError)
})
