import test from 'node:test'
import assert from 'node:assert/strict'
import {normalizeMobileSave,readMobileSave,writeMobileSave} from '../src/runtime/StreetVerseMobileSave.mjs'
const ids=['studio','market','river','stage']
test('invalid, null and malformed checkpoints restore safe walking defaults',()=>{
 const expected={x:50,y:68,car:{x:54,y:68},heading:0,visited:[],vehicle:false}
 for(const raw of [null,[],{},'bad',{x:NaN,y:Infinity,car:null,heading:Infinity}])assert.deepEqual(normalizeMobileSave(raw,ids),expected)
 assert.deepEqual(readMobileSave({getItem:()=>'{bad'},'save',ids),expected)
 assert.deepEqual(readMobileSave({getItem(){throw Error('blocked')}},'save',ids),expected)
})
test('checkpoint positions bounded and rewards not duplicated after restore',()=>{
 const r=normalizeMobileSave({x:-1000,y:1000,car:{x:999,y:-1},heading:-90,visited:['studio','studio','unknown','river'],vehicle:true},ids)
 assert.deepEqual(r,{x:4,y:92,car:{x:96,y:8},heading:270,visited:['studio','river'],vehicle:false})
})
test('storage failures return status rather than interrupt gameplay',()=>{
 assert.equal(writeMobileSave({setItem(){throw Error('quota')}},'save',{}),false)
 let saved
 assert.equal(writeMobileSave({setItem(k,v){saved=[k,v]}},'save',{x:50}),true)
 assert.deepEqual(saved,['save','{"x":50}'])
})
