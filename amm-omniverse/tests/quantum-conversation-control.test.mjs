import test from 'node:test'
import assert from 'node:assert/strict'
import {conversationPose} from '../src/runtime/QuantumConversationControl.mjs'
test('explicit listening takes priority over speech and greetings',()=>{
 const p=conversationPose({listening:true,speaking:true,timeMs:700});
 assert.equal(p.phase,'listening');assert.equal(p.speaking,false);assert.equal(p.allowGreeting,false);assert.ok(p.headNod>0&&p.headNod<=.045);assert.equal(p.micAutoStart,false)
})
test('reduced motion disables nod and greeting',()=>{
 const p=conversationPose({listening:true,reducedMotion:true,timeMs:700});assert.equal(p.headNod,0);assert.equal(p.allowGreeting,false)
 assert.equal(conversationPose({reducedMotion:true}).allowGreeting,false)
})
test('speaking and idle remain distinct without claiming duplex capability',()=>{
 assert.equal(conversationPose({speaking:true}).phase,'speaking');assert.equal(conversationPose({speaking:true}).allowGreeting,false);assert.equal(conversationPose().phase,'idle');assert.equal(conversationPose().allowGreeting,true);assert.equal(conversationPose().fullDuplexVerified,false)
 assert.throws(()=>conversationPose({timeMs:NaN}));assert.throws(()=>conversationPose({listening:'yes'}))
})
