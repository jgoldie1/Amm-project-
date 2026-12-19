import {readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {populate} from '../src/runtime/DistrictStaff.mjs'
import {rounds,step,advance,resume} from '../src/runtime/DistrictRounds.mjs'
import {createDistrictPlaytest,canWalk} from '../src/runtime/StreetVerseDistrictPlaytest.mjs'
import {writePreview} from '../scripts/global-builder-preview.mjs'
import {createHash} from 'node:crypto'
for(const id of ['chicago','tampa','detroit','cleburne']){
 const m=await writePreview(id,'test-results/district-rounds')
 const bytes=await readFile('test-results/district-rounds/'+id+'/preview.glb')
 assert.equal(createHash('sha256').update(bytes).digest('hex'),m.geometry.sha256)
 const layout=createDistrictPlaytest(m.buildings),stops=rounds(m,layout)
 assert.equal(populate(new Group(),stops).children.length,16)
 assert.equal(new Set(stops.map(t=>t.person)).size,16)
 let p={x:0,z:0},count=0
 for(const t of stops){
  let steps=0
  while(advance(stops,count,p)===count){
   assert(++steps<120,t.id)
   const q=step(layout,p,t)
   assert(q&&canWalk(layout,p,q))
   p=q
  }
  count=advance(stops,count,p)
  assert.equal(advance(stops,count,p),count)
  const ids=stops.slice(0,count).map(t=>t.id)
  assert.equal(resume({getItem:()=>JSON.stringify(ids)},id,stops),count)
 }
 assert.equal(count,16)
 assert.equal(resume({getItem:()=>'["bogus"]'},id,stops),0)
 assert.equal(resume({getItem:()=>'{bad'},id,stops),0)
 console.log(id,count)
}
