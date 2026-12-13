import test from 'node:test';
import assert from 'node:assert/strict';
import {compilePropertyProject,PROPERTY_TYPES} from '../src/lib/quantum-property-project.mjs';
import {compileBuildingServices,BUILDING_SERVICE_TYPES} from '../src/lib/quantum-building-services.mjs';
function reachable(graph,start,end,kinds,bidirectional=false){
 const seen=new Set([start]),queue=[start];
 for(let i=0;i<queue.length;i++){const n=queue[i];if(n===end)return true;
 for(const l of graph.links){if(!kinds.includes(l.kind))continue;const next=l.from===n?l.to:bidirectional&&l.to===n?l.from:null;if(next&&!seen.has(next)){seen.add(next);queue.push(next);}}
 }return false;
}
for(const type of PROPERTY_TYPES)test(type+' services and vertical connections',()=>{
 const g=compileBuildingServices(compilePropertyProject({type,westFloors:5,eastFloors:2}));
 const ids=new Set(g.nodes.map(n=>n.id));assert.equal(ids.size,g.nodes.length);
 assert.ok(g.links.every(l=>ids.has(l.from)&&ids.has(l.to)));
 for(const b of g.buildings)for(let f=0;f<b.floors;f++){
 const c=b.circulation[f];assert.ok(reachable(g,b.id+'-outside',c.stairsA,['exit-route','stairs'],true));assert.ok(reachable(g,b.id+'-outside',c.stairsB,['exit-route','stairs'],true));
 assert.ok(reachable(g,b.circulation[0].elevator,c.elevator,['elevator'],true));
 for(const kind of BUILDING_SERVICE_TYPES){const a=b.id+'-'+kind+'-source',z=b.id+'-'+kind+'-floor-'+f;const drain=kind.endsWith('drain');assert.ok(reachable(g,drain?z:a,drain?a:z,[kind]),z);}
 }
 for(const flag of ['engineeringApproved','geometryVerified','gameplayVerified','publishApproved'])assert.equal(g[flag],false);
});
test('single floor requires no vertical links',()=>{const g=compileBuildingServices(compilePropertyProject({westFloors:1,eastFloors:1}));assert.ok(!g.links.some(l=>['stairs','elevator'].includes(l.kind)));});
test('missing intermediate slab fails closed',()=>{const p=compilePropertyProject();assert.throws(()=>compileBuildingServices({...p,parts:p.parts.filter(x=>x.id!=='west-floor-1')}));});
