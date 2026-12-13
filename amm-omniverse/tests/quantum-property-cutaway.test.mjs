import test from 'node:test';
import assert from 'node:assert/strict';
import {buildPropertyCutaway} from '../src/lib/quantum-property-cutaway.mjs';
test('site footprint and unique finite positive geometry',()=>{
 const {site,parts}=buildPropertyCutaway();assert.deepEqual(site,{width:60,depth:40});assert.equal(new Set(parts.map(p=>p.id)).size,parts.length);
 for(const p of parts){assert.ok([p.x,p.y,p.z,p.w,p.h,p.d].every(Number.isFinite));assert.ok(p.w>0&&p.h>0&&p.d>0);assert.ok(Math.abs(p.x)+p.w/2<=30&&Math.abs(p.z)+p.d/2<=20,p.id);}
});
test('station and street amenities present',()=>{
 const {parts}=buildPropertyCutaway();for(const kind of ['platform','rail','booth','gate','stairs','road','marking','shelter','lamp','tree'])assert.ok(parts.some(p=>p.kind===kind),kind);
});
test('two buildings have 4 and 5 floors, furnished rooms and lights',()=>{
 const {parts}=buildPropertyCutaway();for(const [name,n] of [['west',4],['east',5]]){
 assert.equal(parts.filter(p=>p.id.startsWith(name+'-floor-')).length,n);
 assert.equal(parts.filter(p=>p.id.startsWith(name+'-room-')).length,n*3);
 assert.equal(parts.filter(p=>p.id.startsWith(name+'-furniture-')).length,n*3);
 assert.equal(parts.filter(p=>p.id.startsWith(name+'-light-')).length,n*3);
 }
});
test('synthetic model cannot claim runtime verification or publication approval',()=>{
 const p=buildPropertyCutaway();assert.equal(p.source,'TRYAMM_SYNTHETIC');assert.equal(p.runtimeVerified,false);assert.equal(p.publishApproved,false);assert.deepEqual(p,buildPropertyCutaway());
});
