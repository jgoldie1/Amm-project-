'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {selectInstance}=require('../lib/quantum-world-capacity.cjs');
const a={id:'a',world:'chicago',active:9,capacity:10,ready:true};
test('select least utilized ready matching instance',()=>assert.deepEqual(selectInstance([a,{...a,id:'b',active:2},{...a,id:'c',world:'other',active:0}],'chicago'),{status:'candidate',id:'b'}));
test('queue when full or unavailable',()=>assert.deepEqual(selectInstance([{...a,active:10},{...a,id:'b',ready:false}],'chicago'),{status:'queue'}));
test('reject invalid capacity and duplicate identifiers',()=>{assert.throws(()=>selectInstance([{...a,active:11}],'chicago'));assert.throws(()=>selectInstance([a,a],'chicago'));});
