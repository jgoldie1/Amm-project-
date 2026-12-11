import {mkdir,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import path from 'node:path'
import {geographicFootprintPlan} from './geographic-footprint-plan.mjs'
import {buildGeoCloneGLB} from './geoclone-glb.mjs'

// Approximate public neighborhood center, not surveyed coordinates.
const origin=[-87.6658059,41.8678719]
const dataset='syp8-uezg'
const endpoint=new URL('https://data.cityofchicago.org/resource/'+dataset+'.geojson')
endpoint.searchParams.set('$where','within_box(the_geom,41.872,-87.671,41.864,-87.660)')
endpoint.searchParams.set('$limit','2000')
const out=process.argv[2]
if(!out)throw Error('Usage: node acquire-circle-park.mjs new-output-directory')
const response=await fetch(endpoint,{signal:AbortSignal.timeout(60000),redirect:'error',headers:{Accept:'application/geo+json, application/json'}})
if(!response.ok)throw Error('Chicago dataset HTTP '+response.status)
const reader=response.body?.getReader()
if(!reader)throw Error('Missing geographic response')
let size=0;const chunks=[]
try{for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>25*1024*1024)throw Error('Dataset exceeds byte budget');chunks.push(value)}}finally{await reader.cancel().catch(()=>{});reader.releaseLock()}
const raw=Buffer.concat(chunks)
const collection=JSON.parse(raw.toString('utf8'))
if(collection.type!=='FeatureCollection'||!Array.isArray(collection.features)||!collection.features.length||collection.features.length>=2000)throw Error('Empty, invalid or potentially truncated geographic tile')
const normalized={type:'FeatureCollection',features:collection.features.map((f,i)=>({type:'Feature',id:String(f.id??f.properties?.bldg_id??i),geometry:f.geometry,properties:{}}))}
const acquiredOn=new Date().toISOString().slice(0,10)
const plan={...geographicFootprintPlan(normalized,{origin,source:endpoint.href,acquiredOn,maxRadius:1500}),inputSha256:createHash('sha256').update(raw).digest('hex'),licenseReviewRequired:true}
const {bytes,manifest}=await buildGeoCloneGLB(plan)
await mkdir(out,{recursive:false})
await writeFile(path.join(out,'footprint-plan.json'),JSON.stringify(plan,null,2),{flag:'wx'})
await writeFile(path.join(out,'footprints.glb'),bytes,{flag:'wx'})
await writeFile(path.join(out,'manifest.json'),JSON.stringify({...manifest,dataset,featureCount:normalized.features.length,scope:'exterior massing only',heightStatus:'estimated',licenseReviewRequired:true},null,2),{flag:'wx'})
console.log(JSON.stringify({features:normalized.features.length,meshes:manifest.geometry.meshCount,sha256:manifest.geometry.sha256,publishAuthority:false}))
