import test from 'node:test';
import assert from 'node:assert/strict';
import {ACCESSIBILITY_KEY,parseAccessibilityPreferences,loadAccessibilityPreferences,saveAccessibilityPreferences} from '../src/runtime/QuantumAccessibilityPreferences.ts';
const defaults={hand:'both',compact:false,holographic:true};
test('default and invalid preference fields fall back safely',()=>{
 for(const value of [null,'bad','[]','null',' '.repeat(1025)])assert.deepEqual(parseAccessibilityPreferences(value),defaults);
 assert.deepEqual(parseAccessibilityPreferences('{"hand":"unknown","compact":1,"holographic":"false"}'),defaults);
});
test('device preferences merge independently and retain only supported fields',()=>{
 const data=new Map(),store={getItem:key=>data.get(key)??null,setItem:(key,value)=>data.set(key,value)};
 assert.equal(saveAccessibilityPreferences({hand:'right'},store),true);
 assert.equal(saveAccessibilityPreferences({compact:true},store),true);
 assert.equal(saveAccessibilityPreferences({holographic:false},store),true);
 assert.deepEqual(loadAccessibilityPreferences(store),{hand:'right',compact:true,holographic:false});
 assert.deepEqual(Object.keys(JSON.parse(data.get(ACCESSIBILITY_KEY))).sort(),['compact','hand','holographic']);
});
test('blocked browser storage does not prevent accessibility controls from being used',()=>{
 const store={getItem(){throw Error('blocked')},setItem(){throw Error('blocked')}};
 assert.deepEqual(loadAccessibilityPreferences(store),defaults);
 assert.equal(saveAccessibilityPreferences({hand:'left'},store),false);
 assert.equal(saveAccessibilityPreferences({hand:'left'},null),false);
});
