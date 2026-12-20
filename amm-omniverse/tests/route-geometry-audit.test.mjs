import {test} from 'node:test'
import assert from 'node:assert/strict'
import {audit} from '../scripts/route-geometry-audit.mjs'
import {buildPreview} from '../scripts/global-builder-preview.mjs'
test('independent mesh check rejects a route through a building and a stale file reference',async()=>{
 const {bytes,manifest}=await buildPreview('chicago')
 const d={id:'chicago',sha256:manifest.geometry.sha256,legs:[{points:[[0,0],[0,-48]]}]}
 assert.equal((await audit(bytes,d)).rays,6)
 await assert.rejects(audit(bytes,{...d,sha256:'wrong'}),/File changed/)
 d.legs[0].points=[[0,-48],[-57,-48]]
 await assert.rejects(audit(bytes,d),/blocked at stop 1/)
})
