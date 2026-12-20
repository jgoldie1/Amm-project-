import test from 'node:test'
import assert from 'node:assert/strict'
import {district,advance,storage,transit,clear,hub,pathPoint} from '../src/runtime/AccessJourney.mjs'
import {STREETVERSE_GLOBAL_CITIES} from '../src/data/StreetVerseGlobalRegistry.ts'
import {planPreview} from '../scripts/global-builder-preview.mjs'
const sample=id=>district({...planPreview(id),geometry:{sha256:'a'.repeat(64)}})
test('all districts have 16 accessible entrances and bounded journeys',()=>{
 for(const {id} of STREETVERSE_GLOBAL_CITIES){
  const {jobs,layout}=sample(id)
  for(const job of jobs){
   assert.deepEqual(pathPoint(job.sidewalk,1),job.door)
   for(const reverse of [true,false]){
    const wait=transit(layout,job.curb,.5,reverse)
    assert(wait.blocked)
    assert.deepEqual(wait.bus,reverse?job.curb:hub)
    assert.deepEqual(transit(layout,job.curb,1,reverse).bus,reverse?hub:job.curb)
   }
  }
 }
})
test('swept vehicle collision includes pedestrians, buildings and boundaries',()=>{
 const {layout}=sample('chicago')
 assert(!clear(layout,hub,{x:48,z:48},2.6))
 assert(!clear(layout,hub,{x:0,z:36},2.6,[{x:2,z:18}]))
 assert(!clear(layout,hub,{x:0,z:65},2.6))
 assert(clear(layout,hub,{x:0,z:36},2.6))
})
test('restore all 160 checkpoints and survive damaged latest write',()=>{
 const data=new Map(),db=storage('a',{getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)})
 let state=db.load()
 for(let i=0;i<160;i++){state=advance(state);assert(db.save(state));assert.deepEqual(db.load(),state)}
 assert.deepEqual(state,{done:16,stage:0})
 assert.deepEqual(advance(state),state)
 data.set('a.b','bad')
 assert.deepEqual(db.load(),{done:15,stage:9})
 assert(!storage('a',null).save(state))
})
