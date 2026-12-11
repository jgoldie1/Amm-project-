import {readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import path from 'node:path'
import {reviewStreetGraph} from './geoclone-route-review.mjs'
const dir=process.argv[2]
assert.ok(dir,'review directory required')
const json=async name=>JSON.parse(await readFile(path.join(dir,name),'utf8'))
const building=await json('manifest.json'),street=await json('street-manifest.json'),plan=await json('footprint-plan.json'),graph=await json('street-graph.json')
for(const [name,manifest,digest] of [['footprints.glb',building,'10d9778ed9feb2370293a9f884ca69a61268094da88a8609d5526eeebc7eb736'],['streets.glb',street,'ec15778d2eb6887fdbe14d3e238b4d99f7b8d310785dca58034111aaeb6ab6d5']]){
 const bytes=await readFile(path.join(dir,name))
 assert.equal(bytes.toString('ascii',0,4),'glTF')
 assert.equal(bytes.readUInt32LE(4),2)
 assert.equal(bytes.readUInt32LE(8),bytes.length)
 const actual=createHash('sha256').update(bytes).digest('hex')
 assert.equal(actual,manifest.geometry?.sha256??manifest.sha256)
 assert.equal(actual,digest,'Baseline drift requires explicit review and rebaseline')
 assert.equal(manifest.publishAuthority,false)
 assert.equal(manifest.licenseReviewRequired,true)
}
assert.equal(plan.buildings.length,540)
assert.equal(building.geometry.meshCount,540)
assert.equal(street.segments,362)
assert.equal(street.meshCount,1086)
const report=reviewStreetGraph(graph)
assert.deepEqual(report,await json('route-review.json'))
assert.equal(report.nodes,348)
assert.equal(report.edges,362)
assert.equal(report.components,1)
assert.equal(report.connectedFraction,1)
assert.equal(report.topologyVerified,false)
assert.equal(report.pedestrianSafetyVerified,false)
assert.equal(street.walkabilityVerified,false)
assert.equal(building.productionCertified,false)
const result={schema:'tryamm.geoclone.regression-lock.v1',status:'passed',buildingMeshes:540,streetMeshes:1086,routeNodes:348,routeEdges:362,publishAuthority:false}
await writeFile(path.join(dir,'regression-lock.json'),JSON.stringify(result,null,2),{flag:'wx'})
console.log(JSON.stringify(result))
