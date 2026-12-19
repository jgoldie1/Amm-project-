// Headless rig regression. Geometry and motion come from the original files.
// Image decoding and GPU rendering must be checked separately in Playwright.
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {Box3,Vector3} from 'three'
import {loadPlayer} from '../src/runtime/DistrictCast.mjs'
globalThis.self=globalThis
globalThis.createImageBitmap=async()=>({width:1,height:1})
const fetchBlob=globalThis.fetch
globalThis.fetch=async path=>path.startsWith('blob:')?fetchBlob(path):new Response(await readFile('public'+path))
for(const [id,joints] of [['bj-stubbs',17],['jacobie-stubbs',24],['lateasia-monroe',9]]){
 const actor=await loadPlayer(id)
 assert.equal(actor.joints,joints)
 let min=Infinity,max=0
 const poses=new Set()
 for(let i=0;i<30;i++){
  actor.animate(.05,true)
  actor.root.updateMatrixWorld(true)
  const bounds=new Box3()
  actor.root.traverseVisible(o=>{
   if(o.isMesh)bounds.union(new Box3().setFromObject(o,true))
  })
  const size=bounds.getSize(new Vector3())
  assert(size.toArray().every(Number.isFinite)&&size.y>1.2&&size.y<2.3,id+' invalid walk bounds')
  min=Math.min(min,size.y);max=Math.max(max,size.y)
  poses.add(size.toArray().map(v=>v.toFixed(4)).join(','))
 }
 assert(poses.size>2,id+' frozen')
 actor.dispose()
 console.log(id,actor.clip,poses.size,min,max)
}
