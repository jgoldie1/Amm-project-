import test from 'node:test'
import assert from 'node:assert/strict'
import {generateDistrict} from '../src/runtime/StreetVerseAutonomousDistrictProof.ts'
test('district is reproducible and bounded',()=>{
 const d=generateDistrict(2027,25)
 assert.deepEqual(d,generateDistrict(2027,25))
 assert.notDeepEqual(d,generateDistrict(2028,25))
 assert.equal(d.buildings.length,25)
 assert.equal(d.residents.length,25)
 assert.equal(d.missions.length,25)
 assert.equal(d.publication,'preview-only')
 assert.throws(()=>generateDistrict(1,101))
})
test('buildings do not overlap and mission references resolve',()=>{
 const d=generateDistrict(2027,100)
 for(const a of d.buildings) for(const b of d.buildings) if(a!==b) assert.ok(Math.abs(a.x-b.x)>=(a.width+b.width)/2||Math.abs(a.z-b.z)>=(a.depth+b.depth)/2)
 for(const r of d.residents) assert.ok(d.buildings.some(b=>b.id===r.buildingId))
 for(const m of d.missions){assert.ok(d.residents.some(r=>r.id===m.residentId));assert.ok(d.buildings.some(b=>b.id===m.destinationId))}
})
