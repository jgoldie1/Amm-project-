import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createOneHandState,oneHandAction} from '../src/quantum-character-engine/quantumOneHandXR.mjs'
test('one controller holds two distinct objects',()=>{
 let s=createOneHandState()
 s=oneHandAction(s,{type:'grab',objectId:'tool'})
 s=oneHandAction(s,{type:'switch'})
 s=oneHandAction(s,{type:'grab',objectId:'part'})
 assert.equal(s.right,'tool')
 assert.equal(s.left,'part')
 assert.deepEqual(oneHandAction(s,{type:'reset'}),createOneHandState())
})
test('assistance requires explicit matching confirmation',()=>{
 let s=createOneHandState()
 s=oneHandAction(s,{type:'request-assist',objectId:'part'})
 assert.equal(s.left,null)
 assert.equal(oneHandAction(s,{type:'confirm-assist',objectId:'other'}).left,null)
 s=oneHandAction(s,{type:'confirm-assist',objectId:'part'})
 assert.equal(s.left,'part')
 assert.equal(s.pending,null)
 assert.equal(oneHandAction(s,{type:'grab',objectId:'part'}).right,null)
})
test('left physical controller can assist right and cancel',()=>{
 let s=createOneHandState('left')
 s=oneHandAction(s,{type:'request-assist',objectId:'part'})
 s=oneHandAction(s,{type:'cancel'})
 assert.equal(oneHandAction(s,{type:'confirm-assist',objectId:'part'}).right,null)
 assert.throws(()=>oneHandAction(s,{type:'unknown'}))
})
