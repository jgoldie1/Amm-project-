import test from 'node:test'
import assert from 'node:assert/strict'
import {planVirtualStreetRoute} from '../scripts/streetverse-virtual-mobility.mjs'
const nodes=[{id:'a',x:0,z:0},{id:'b',x:10,z:0},{id:'c',x:20,z:0},{id:'d',x:10,z:10}]
const edges=[{id:'ab',from:'a',to:'b',bidirectional:true},{id:'bc',from:'b',to:'c',bidirectional:false},{id:'ad',from:'a',to:'d',bidirectional:true},{id:'dc',from:'d',to:'c',bidirectional:true}]
test('shortest simulated route and detour on closure',()=>{const input={nodes,edges,start:'a',finish:'c'};const r=planVirtualStreetRoute(input);assert.deepEqual(r.nodeIds,['a','b','c']);assert.equal(r.distanceMeters,20);assert.equal(r.realVehicleControl,false);assert.deepEqual(planVirtualStreetRoute({...input,closedEdgeIds:['bc']}).nodeIds,['a','d','c'])})
test('respects directional virtual roads and unreachable destinations',()=>{const r=planVirtualStreetRoute({nodes,edges:edges.slice(0,2),start:'c',finish:'a'});assert.equal(r.available,false)})
test('rejects invalid nodes, invalid coordinates and duplicate edge ids',()=>{const input={nodes,edges,start:'a',finish:'c'};assert.throws(()=>planVirtualStreetRoute({...input,nodes:[...nodes,nodes[0]]}));assert.throws(()=>planVirtualStreetRoute({...input,edges:[...edges,edges[0]]}));assert.throws(()=>planVirtualStreetRoute({...input,nodes:nodes.map(n=>({...n,x:Infinity}))}))})
