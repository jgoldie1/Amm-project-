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
for(const [id,joints] of [['bj-stubbs',17],['jacobie-stubbs',24],['lateasia-monroe',24]]){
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
import {architecture,room} from '../src/runtime/DistrictVenues.mjs'
import {Group,Mesh,BoxGeometry,MeshStandardMaterial} from 'three'
import {planPreview} from '../scripts/global-builder-preview.mjs'
for(const city of ['chicago','tampa','detroit','cleburne']){
 const model=new Group(),m=planPreview(city)
 for(const b of m.buildings){
  const wall=new Mesh(new BoxGeometry(),new MeshStandardMaterial())
  wall.name=b.id;model.add(wall)
 }
 architecture(model,{...m,geometry:{sha256:'123456'}})
 assert(model.getObjectByName('City facade details').count>16)
}
for(let type=0;type<4;type++)assert(room(type).getObjectByName('Counter'))
import {speak} from '../src/runtime/DistrictSpeech.mjs'
let utterance,complete=false
globalThis.window={SpeechSynthesisUtterance:class {},speechSynthesis:{speak:u=>{utterance=u}}}
globalThis.SpeechSynthesisUtterance=window.SpeechSynthesisUtterance
globalThis.requestAnimationFrame=()=>1
globalThis.cancelAnimationFrame=()=>{}
const bj=await loadPlayer('bj-stubbs')
let face
bj.root.traverseVisible(m=>{if(m.morphTargetDictionary?.viseme_AA!==undefined)face=m})
assert(face)
speak(bj,'A test',()=>{},()=>{complete=true})
utterance.onstart()
assert(face.morphTargetInfluences[face.morphTargetDictionary.viseme_AA]>0)
utterance.onend()
assert(complete)
assert.equal(face.morphTargetInfluences[face.morphTargetDictionary.viseme_AA],0)
bj.dispose()
