import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {exportGeoDistrict} from '../scripts/streetverse-geo-export.mjs'
const hash=x=>createHash('sha256').update(x).digest('hex')
const fixture=()=>{
 const roads={type:'FeatureCollection',features:[{geometry:{type:'LineString',coordinates:[[0,0],[.001,0],[.001,.001]]}}]}
 const buildings={type:'FeatureCollection',features:[{geometry:{type:'Polygon',coordinates:[[[.0001,.0001],[.0002,.0001],[.0002,.0002],[.0001,.0002],[.0001,.0001]]]}}]}
 const sources=Object.entries({roads,buildings}).map(([kind,data])=>({kind,url:'https://example.invalid/'+kind,license:'synthetic fixture',reviewRef:'fixture',retrievedDate:'2026-12-08',provider:'first-party',googleDerived:false,rightsReviewed:true,rightsRef:'fixture',privacyReviewed:true,permissions:{store:true,derive:true},sha256:hash(JSON.stringify(data))}))
 return {cityId:'fixture',origin:[0,0],roads,buildings,sources}
}
test('export produces valid binary glTF containing two road segments and extruded building',async()=>{
 const r=await exportGeoDistrict(fixture()),b=r.bytes
 assert.equal(b.toString('ascii',0,4),'glTF');assert.equal(b.readUInt32LE(8),b.length)
 const json=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)).toString('utf8'))
 assert.equal(json.meshes.length,3);assert.equal(r.manifest.geometry.meshCount,3);assert.equal(r.manifest.geometry.sha256,hash(b))
 assert.equal(r.manifest.productionCertified,false);assert.equal(r.manifest.collisionVerified,false);assert.equal(r.manifest.realWorldAccuracyVerified,false)
})
test('changed input and unapproved source fail before exporting',async()=>{
 const f=fixture();f.roads.features[0].geometry.coordinates[1]=[.002,0]
 await assert.rejects(exportGeoDistrict(f),/digest mismatch/)
 const g=fixture();g.sources[0].permissions.derive=false
 await assert.rejects(exportGeoDistrict(g),/approval/)
 const h=fixture();h.sources[0].googleDerived=true
 await assert.rejects(exportGeoDistrict(h),/approval/)
})
