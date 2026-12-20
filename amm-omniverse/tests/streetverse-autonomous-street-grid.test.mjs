import test from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'
import {createAutonomousStreetGrid} from '../src/runtime/StreetVerseAutonomousStreetGrid.ts'
import {generatedDistrictBlocksMovement} from '../src/runtime/StreetVerseGeneratedDistrictCollision.ts'
test('district grid creates traversable roads and sidewalks',()=>{
 const p=createAutonomousStreetGrid(2027,25)
 try{
 assert.equal(p.streets.children.length,36)
 assert.equal(p.colliders.length,25)
 for(let i=0;i<=5;i++)for(let j=0;j<=5;j++)assert.equal(generatedDistrictBlocksMovement(new THREE.Vector3(i*32,0,j*32),p.colliders),false)
 }finally{p.dispose()}
})
