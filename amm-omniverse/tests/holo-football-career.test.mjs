import test from 'node:test'
import assert from 'node:assert/strict'
import {createFootballCareer,shiftMascot,advanceCareer,careerStages,previewBrandOffer,immersiveFootballMode} from '../src/runtime/holoFootballCareer.mjs'
const match=mode=>advanceCareer(advanceCareer(createFootballCareer(mode)))
test('traditional mode cannot transform',()=>{const s=match('traditional');assert.equal(shiftMascot(s,{approvedMascotId:'lion'}),s)})
test('holographic mascot consumes energy without competitive bonus',()=>{const s=shiftMascot(match('holographic'),{approvedMascotId:'lion'});assert.equal(s.form,'lion');assert.equal(s.energy,75);assert.equal(s.competitiveBonus,0)})
test('career stages terminate and restore athlete form',()=>{let s=createFootballCareer();for(let i=0;i<careerStages.length;i++)s=advanceCareer(s);assert.equal(s.completed,true);assert.equal(s.form,'athlete')})
test('offers are fictional and nonpayable',()=>{assert.equal(previewBrandOffer({brand:'Demo',amount:100,deliverables:['interview']}).payable,false);assert.throws(()=>previewBrandOffer({amount:-1}))})
test('XR requires support and clear space',()=>{assert.equal(immersiveFootballMode('ar',{ar:true}),'screen');assert.equal(immersiveFootballMode('vr',{vr:true,clearSpace:true}),'vr-seated')})
