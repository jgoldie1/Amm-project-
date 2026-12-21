import {STREETVERSE_GLOBAL_CITIES} from '../src/data/StreetVerseGlobalRegistry.ts'
import {writePreview} from './global-builder-preview.mjs'
import {rounds,step,advance,resume} from '../src/runtime/DistrictRounds.mjs'
import {populate} from '../src/runtime/DistrictStaff.mjs'
import {createDistrictPlaytest,canWalk} from '../src/runtime/StreetVerseDistrictPlaytest.mjs'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {Box3,Vector3} from 'three'
import {createHash} from 'node:crypto'
import {cp,rename,mkdir,readFile,writeFile,mkdtemp} from 'node:fs/promises'
import assert from 'node:assert/strict'
await mkdir('test-results',{recursive:true})
const out=await mkdtemp('test-results/registry-')
const rows=[],seen=new Set()
for(const {id} of STREETVERSE_GLOBAL_CITIES){
 assert(/^[a-z0-9-]+$/.test(id)&&!seen.has(id));seen.add(id)
 let failedCheck='generation'
 try{
  await writePreview(id,out)
  failedCheck='manifest'
  const m=JSON.parse(await readFile(out+'/'+id+'/manifest.json','utf8'))
  const bytes=await readFile(out+'/'+id+'/preview.glb')
  assert.equal(m.cityId,id)
  assert.equal(m.publishAuthority,false)
  assert.equal(createHash('sha256').update(bytes).digest('hex'),m.geometry.sha256)
  failedCheck='geometry'
  const {scene}=await new GLTFLoader().parseAsync(Uint8Array.from(bytes).buffer,'')
  for(const b of m.buildings){
   const obj=scene.getObjectByName(b.id)
   assert(obj?.isMesh)
   const bounds=new Box3().setFromObject(obj)
   for(const [vec,a] of [[bounds.getCenter(new Vector3()),b.position],[bounds.getSize(new Vector3()),b.size]])
    assert(vec.distanceTo(new Vector3(...a))<.01)
  }
  failedCheck='navigation'
  const layout=createDistrictPlaytest(m.buildings),stops=rounds(m,layout)
  failedCheck='npc'
  assert.equal(populate(scene,stops).children.length,16)
  for(const restart of [false,true]){
   let p={x:0,z:0}
   for(let i=0;i<stops.length;i++){
    failedCheck='navigation'
    if(restart)p={x:0,z:0}
    let remaining=120
    while(advance(stops,i,p)===i){
     assert(--remaining>0)
     const q=step(layout,p,stops[i])
     assert(q&&canWalk(layout,p,q))
     p=q
    }
    failedCheck='saveReload'
    assert.equal(resume({getItem:()=>JSON.stringify(stops.slice(0,i+1).map(t=>t.id))},id,stops),i+1)
   }
  }
  rows.push({id,passed:true,visits:16,sha256:m.geometry.sha256})
 }catch(e){rows.push({id,passed:false,failedCheck,error:e.message});process.exitCode=1}
}
await writeFile(out+'/report.json',JSON.stringify({productionCertified:false,publishAuthority:false,rows},null,2))
console.log(out,rows.length,rows.filter(x=>!x.passed))

if(!process.exitCode && process.argv[2]==='--stage'){
 const target='public/generated-assets/global-builder'
 await mkdir(target,{recursive:true})
 for(const row of rows)await cp(out+'/'+row.id,target+'/'+row.id,{recursive:true})
 await writeFile(target+'/verified.tmp',JSON.stringify(rows))
 await rename(target+'/verified.tmp',target+'/verified.json')
}
