import test from 'node:test';
import assert from 'node:assert/strict';
import {compilePropertyProject,PROPERTY_TYPES} from '../src/lib/quantum-property-project.mjs';
for(const type of PROPERTY_TYPES)test(type+' configurable property',()=>{
 const r=compilePropertyProject({type,westFloors:5,eastFloors:2,showTransit:false});
 assert.equal(r.parts.filter(p=>p.kind==='room').length,21);
 assert.equal(r.parts.filter(p=>p.id.startsWith('west-floor-')).length,5);
 assert.equal(r.parts.filter(p=>p.id.startsWith('east-floor-')).length,2);
 assert.ok(r.parts.every(p=>p.level!=='transit'));
 assert.equal(new Set(r.parts.map(p=>p.id)).size,r.parts.length);
 assert.equal(r.commercialDeliveryAuthorized,false);
});
test('invalid configuration rejected',()=>{for(const options of [{type:'constructor'},{westFloors:6},{title:''},{showTransit:1}])assert.throws(()=>compilePropertyProject(options));});
test('default profile retains station and nine floors',()=>{const r=compilePropertyProject();assert.equal(r.parts.filter(p=>p.kind==='room').length,27);assert.ok(r.parts.some(p=>p.kind==='platform'));});
