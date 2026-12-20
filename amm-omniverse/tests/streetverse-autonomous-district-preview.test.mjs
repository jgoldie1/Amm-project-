import test from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'
import {createAutonomousDistrictPreview} from '../src/runtime/StreetVerseAutonomousDistrictPreview.ts'
import {generatedDistrictBlocksMovement} from '../src/runtime/StreetVerseGeneratedDistrictCollision.ts'
test('generated buildings have movement collision proxies',()=>{
 const p=createAutonomousDistrictPreview(2027,25)
 try{
 assert.equal(p.root.children.length,25)
 assert.equal(p.colliders.length,25)
 for(const b of p.district.buildings)assert.equal(generatedDistrictBlocksMovement(new THREE.Vector3(b.x,0,b.z),p.colliders),true)
 for(const r of p.district.residents)assert.equal(generatedDistrictBlocksMovement(new THREE.Vector3(r.x,0,r.z),p.colliders),false)
 }finally{p.dispose()}
 assert.equal(p.root.children.length,0)
})
