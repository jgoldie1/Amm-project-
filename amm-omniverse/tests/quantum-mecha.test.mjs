import test from 'node:test'
import assert from 'node:assert/strict'
import {start,step,restore,forms} from '../public/quantum-mecha/core.mjs'
test('four forms',()=>{for(const f of forms)assert.equal(step(start(),f).form,f)})
test('artifact requires scan and travel',()=>{assert.equal(step(start(),'recover').recovered,false);assert.equal(restore(['scan','east','east','east','recover','finish']).done,true)})
test('replay preserves morale and relationships',()=>{const s=restore(['support','support','titan']);assert.equal(s.morale,70);assert.equal(s.bond,2);assert.equal(s.form,'titan')})
test('invalid replay rejected',()=>assert.throws(()=>restore([null])))
