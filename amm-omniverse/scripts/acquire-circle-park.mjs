import {mkdir,writeFile,readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import path from 'node:path'
import {geographicFootprintPlan} from './geographic-footprint-plan.mjs'
import {buildGeoCloneGLB} from './geoclone-glb.mjs'

// Retry only transient provider failures, with bounded backoff; never substitute fictional data.
async function acquirePublicData(url,options={}){
 for(let attempt=0;attempt<4;attempt++){
  let response
  try{response=await fetch(url,{...options,signal:AbortSignal.timeout(60000),redirect:'error'})}
  catch(error){if(attempt===3)throw error;await new Promise(resolve=>setTimeout(resolve,1000*2**attempt));continue}
  if(response.ok||![429,500,502,503,504].includes(response.status)||attempt===3)return response
  await response.body?.cancel()
  await new Promise(resolve=>setTimeout(resolve,1000*2**attempt))
 }
 throw Error('Public dataset unavailable')
}

// Approximate public neighborhood center, not surveyed coordinates.
const origin=[-87.6658059,41.8678719]
const dataset='syp8-uezg'
const endpoint=new URL('https://data.cityofchicago.org/resource/'+dataset+'.geojson')
endpoint.searchParams.set('$where','within_box(the_geom,41.872,-87.671,41.864,-87.660)')
endpoint.searchParams.set('$limit','2000')
const out=process.argv[2]
if(!out)throw Error('Usage: node acquire-circle-park.mjs new-output-directory')
const acquiredOn=new Date().toISOString().slice(0,10)
await mkdir(out,{recursive:false})
const snapshot=process.argv[3]
if(snapshot){
 const [planRaw,manifestRaw,bytes]=await Promise.all(['footprint-plan.json','manifest.json','footprints.glb'].map(file=>readFile(path.join(snapshot,file))))
 const plan=JSON.parse(planRaw.toString('utf8')),manifest=JSON.parse(manifestRaw.toString('utf8'))
 const digest=createHash('sha256').update(bytes).digest('hex')
 if(digest!=='10d9778ed9feb2370293a9f884ca69a61268094da88a8609d5526eeebc7eb736'||manifest.geometry?.sha256!==digest||manifest.geometry?.bytes!==bytes.length||manifest.geometry?.meshCount!==540||plan.buildings?.length!==540||plan.source!==endpoint.href||manifest.source!==plan.source||JSON.stringify(plan.origin)!==JSON.stringify(origin)||plan.publishAuthority!==false||manifest.publishAuthority!==false||plan.productionCertified!==false||manifest.productionCertified!==false||plan.exactDigitalTwin!==false||manifest.exactDigitalTwin!==false)throw Error('Rejected previous building snapshot')
 await writeFile(path.join(out,'footprint-plan.json'),planRaw,{flag:'wx'})
 await writeFile(path.join(out,'footprints.glb'),bytes,{flag:'wx'})
 await writeFile(path.join(out,'manifest.json'),JSON.stringify({...manifest,reusedSnapshot:true,sourceRun:48729744848,sourceArtifact:16494311693},null,2),{flag:'wx'})
 console.log(JSON.stringify({features:540,meshes:540,sha256:digest,reusedSnapshot:true,originalAcquisitionDate:plan.acquiredOn,publishAuthority:false}))
}else{
const response=await acquirePublicData(endpoint,{headers:{Accept:'application/geo+json, application/json'}})
if(!response.ok)throw Error('Chicago dataset HTTP '+response.status)
const reader=response.body?.getReader()
if(!reader)throw Error('Missing geographic response')
let size=0;const chunks=[]
try{for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>25*1024*1024)throw Error('Dataset exceeds byte budget');chunks.push(value)}}finally{await reader.cancel().catch(()=>{});reader.releaseLock()}
const raw=Buffer.concat(chunks)
const collection=JSON.parse(raw.toString('utf8'))
if(collection.type!=='FeatureCollection'||!Array.isArray(collection.features)||!collection.features.length||collection.features.length>=2000)throw Error('Empty, invalid or potentially truncated geographic tile')
const normalized={type:'FeatureCollection',features:collection.features.map((f,i)=>({type:'Feature',id:String(f.id??f.properties?.bldg_id??i),geometry:f.geometry,properties:{}}))}

const plan={...geographicFootprintPlan(normalized,{origin,source:endpoint.href,acquiredOn,maxRadius:1500}),inputSha256:createHash('sha256').update(raw).digest('hex'),licenseReviewRequired:true}
const {bytes,manifest}=await buildGeoCloneGLB(plan)

await writeFile(path.join(out,'footprint-plan.json'),JSON.stringify(plan,null,2),{flag:'wx'})
await writeFile(path.join(out,'footprints.glb'),bytes,{flag:'wx'})
await writeFile(path.join(out,'manifest.json'),JSON.stringify({...manifest,dataset,featureCount:normalized.features.length,scope:'exterior massing only',heightStatus:'estimated',licenseReviewRequired:true},null,2),{flag:'wx'})
console.log(JSON.stringify({features:normalized.features.length,meshes:manifest.geometry.meshCount,sha256:manifest.geometry.sha256,publishAuthority:false}))

}

const streetEndpoint=new URL('https://data.cityofchicago.org/resource/pr57-gg9e.geojson')
streetEndpoint.searchParams.set('$where','intersects(the_geom, \'POLYGON ((-87.671 41.864, -87.660 41.864, -87.660 41.872, -87.671 41.872, -87.671 41.864))\')')
streetEndpoint.searchParams.set('$limit','2000')
// Reuse only the exact locked street artifact, never silently accept new geometry.
const streetSnapshot=process.argv[4]
if(streetSnapshot){
 const [bytes,manifestRaw,graphRaw,reviewRaw]=await Promise.all(['streets.glb','street-manifest.json','street-graph.json','route-review.json'].map(file=>readFile(path.join(streetSnapshot,file))))
 const manifest=JSON.parse(manifestRaw),graph=JSON.parse(graphRaw),review=JSON.parse(reviewRaw)
 const digest=createHash('sha256').update(bytes).digest('hex')
 const {reviewStreetGraph}=await import('./geoclone-route-review.mjs')
 const {default:assert}=await import('node:assert/strict')
 assert.equal(digest,'ec15778d2eb6887fdbe14d3e238b4d99f7b8d310785dca58034111aaeb6ab6d5','Street snapshot differs from locked geometry')
 assert.equal(manifest.sha256,digest)
 assert.equal(manifest.source,streetEndpoint.href)
 assert.equal(manifest.segments,362)
 assert.equal(manifest.meshCount,1086)
 assert.equal(manifest.publishAuthority,false)
 assert.equal(manifest.walkabilityVerified,false)
 assert.equal(manifest.licenseReviewRequired,true)
 assert.deepEqual(reviewStreetGraph(graph),review)
 assert.equal(review.nodes,348)
 assert.equal(review.edges,362)
 assert.equal(review.components,1)
 assert.equal(review.topologyVerified,false)
 assert.equal(review.pedestrianSafetyVerified,false)
 for(const [name,data] of [['streets.glb',bytes],['street-manifest.json',manifestRaw],['street-graph.json',graphRaw],['route-review.json',reviewRaw]])await writeFile(path.join(out,name),data,{flag:'wx'})
 console.log(JSON.stringify({reusedStreetSnapshot:true,sha256:digest,publishAuthority:false}))
}else{
const streetResponse=await acquirePublicData(streetEndpoint)
if(!streetResponse.ok)throw Error('Chicago street dataset HTTP '+streetResponse.status)
const streetReader=streetResponse.body?.getReader()
if(!streetReader)throw Error('Missing street response')
let streetSize=0;const streetChunks=[]
try{for(;;){const {done,value}=await streetReader.read();if(done)break;streetSize+=value.byteLength;if(streetSize>25*1024*1024)throw Error('Street response exceeds budget');streetChunks.push(value)}}finally{await streetReader.cancel().catch(()=>{});streetReader.releaseLock()}
const streetRaw=Buffer.concat(streetChunks)
const {buildStreetReview}=await import('./geoclone-streets.mjs')
const streets=await buildStreetReview(JSON.parse(streetRaw.toString('utf8')),origin)
await writeFile(path.join(out,'streets.glb'),streets.bytes,{flag:'wx'})
await writeFile(path.join(out,'street-graph.json'),JSON.stringify(streets.graph),{flag:'wx'})
await writeFile(path.join(out,'street-manifest.json'),JSON.stringify({...streets.manifest,source:streetEndpoint.href,inputSha256:createHash('sha256').update(streetRaw).digest('hex'),acquiredOn,licenseReviewRequired:true},null,2),{flag:'wx'})
console.log(JSON.stringify(streets.manifest))

const {reviewStreetGraph}=await import('./geoclone-route-review.mjs')
const routeReview=reviewStreetGraph(streets.graph)
await writeFile(path.join(out,'route-review.json'),JSON.stringify(routeReview,null,2),{flag:'wx'})
console.log(JSON.stringify(routeReview))

}
