import test from 'node:test'
import assert from 'node:assert/strict'
import {newSeason,act} from '../src/runtime/holoFootballPlayable.mjs'
const start=mode=>act(act(newSeason(mode),'team-talk'),'focus')
test('traditional football rejects transformation',()=>{const s=start('traditional');assert.equal(act(s,'transform'),s)})
test('fantasy mascot improves next play and consumes energy',()=>{let s=act(start('holographic'),'transform');assert.equal(s.energy,75);s=act(s,'pass');assert.equal(s.yards,20);assert.equal(s.shifted,false)})
test('complete career with fictional sponsorship',()=>{let s=start('holographic');for(let i=0;i<6;i++)s=act(s,'pass');s=act(s,'watch-show');for(let i=0;i<6;i++)s=act(s,'pass');for(const a of ['credit-team','respect-opponent','accept-fictional','finish'])s=act(s,a);assert.equal(s.done,true);assert.equal(s.points,100);assert.ok(s.score>0)})
