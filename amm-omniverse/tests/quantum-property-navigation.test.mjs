import test from 'node:test';
import assert from 'node:assert/strict';
import {compilePropertyProject,PROPERTY_TYPES} from '../src/lib/quantum-property-project.mjs';
import {compilePropertyNavigation,canOccupyPropertyPoint,routePropertyRoom} from '../src/lib/quantum-property-navigation.mjs';
for(const type of PROPERTY_TYPES)test(type+' ground-floor routes',()=>{
 const p=compilePropertyProject({type,westFloors:5,eastFloors:2}),nav=compilePropertyNavigation(p);
 assert.equal(nav.physicsVerified,false);assert.equal(nav.gameplayVerified,false);
 for(const b of nav.buildings)for(const room of b.rooms){
 const path=routePropertyRoom(nav,b.id,room.id);
 assert.ok(path?.length>1,room.id);
 assert.deepEqual(path[0],b.entry);assert.deepEqual(path.at(-1),{x:room.x,z:room.z});
 assert.ok(path.every(p=>canOccupyPropertyPoint(b,p)));
 for(let i=1;i<path.length;i++){const a=path[i-1],c=path[i];assert.equal(Math.abs(a.x-c.x)+Math.abs(a.z-c.z),.5);assert.ok(canOccupyPropertyPoint(b,{x:(a.x+c.x)/2,z:(a.z+c.z)/2}));}
 }
});
test('wall and furniture footprints are blocked',()=>{
 const p=compilePropertyProject(),nav=compilePropertyNavigation(p);
 for(const b of nav.buildings)for(const part of p.parts.filter(p=>p.id.startsWith(b.id+'-')&&['wall','furniture'].includes(p.kind)&&p.y<2)){
 assert.equal(canOccupyPropertyPoint(b,part),false,part.id);
 }
});
test('unknown room and missing slab fail closed',()=>{
 const p=compilePropertyProject();assert.throws(()=>routePropertyRoom(compilePropertyNavigation(p),'west','missing'));
 assert.throws(()=>compilePropertyNavigation({...p,parts:p.parts.filter(x=>x.id!=='west-floor-0')}));
});
