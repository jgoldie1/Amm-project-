'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {key,update}=require('../lib/quantum-world-memory.cjs');
const scope={world:'streetverse',timeline:'present',home:'pilot'};
const initial={id:key(scope.world,scope.timeline,scope.home),version:0,state:{light:false,tv:false,food:1,energy:50}};
test('snapshot updates survive serialization without mutating input',()=>{const next=update(initial,scope,0,'light',true);const loaded=JSON.parse(JSON.stringify(next));assert.equal(loaded.state.light,true);assert.equal(loaded.version,1);assert.equal(initial.state.light,false);assert.equal(update(loaded,scope,1,'tv',true).state.tv,true);});
test('reject stale version and alternate timeline',()=>{assert.throws(()=>update(initial,scope,1,'light',true));assert.throws(()=>update(initial,{...scope,timeline:'historical'},0,'light',true));});
test('reject unauthorized update',()=>assert.throws(()=>update(initial,scope,0,'light',false)));
