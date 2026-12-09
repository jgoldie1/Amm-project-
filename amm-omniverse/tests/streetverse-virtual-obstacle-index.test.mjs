import test from 'node:test'
import assert from 'node:assert/strict'
import {createVirtualObstacleIndex} from '../scripts/streetverse-virtual-obstacle-index.mjs'
const wall=[[[5,-1,-2],[5,3,-2],[5,3,2]],[[5,-1,-2],[5,3,2],[5,-1,2]]]
test('BVH finds simulated wall from either side and respects segment length',()=>{
 const index=createVirtualObstacleIndex(wall)
 try{
 assert.deepEqual(index.querySegment([0,1,0],[10,1,0]),{blocked:true,distanceMeters:5,simulationOnly:true,vehicleControl:false,collisionCertified:false})
 assert.equal(index.querySegment([10,1,0],[0,1,0]).blocked,true)
 assert.equal(index.querySegment([0,1,0],[4,1,0]).blocked,false)
 assert.equal(index.querySegment([0,4,0],[10,4,0]).blocked,false)
 }finally{index.dispose()}
})
test('rejects degenerate geometry and invalid or disposed queries',()=>{
 assert.throws(()=>createVirtualObstacleIndex([[[0,0,0],[1,0,0],[2,0,0]]]))
 const index=createVirtualObstacleIndex(wall)
 assert.throws(()=>index.querySegment([0,0,0],[Infinity,0,0]))
 assert.throws(()=>index.querySegment([0,0,0],[0,0,0]))
 index.dispose();index.dispose()
 assert.throws(()=>index.querySegment([0,1,0],[10,1,0]),/disposed/)
})
