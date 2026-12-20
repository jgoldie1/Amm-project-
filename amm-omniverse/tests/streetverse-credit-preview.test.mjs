import test from 'node:test'
import assert from 'node:assert/strict'
import {previewCredits} from '../src/data/StreetVerseCreditPreview.ts'
import {creditItemsByChannel} from '../src/data/TryammHoloPlayCreditEconomy.ts'
const w=Object.freeze({status:'active',refundDebtUnits:0,holoCredits:20,playCredits:10})
test('catalog estimates spend earned first and never mutate wallets',()=>{
 const cost=creditItemsByChannel('STREETVERSE').find(x=>x.id==='rp-scene-compile').costUnits
 assert.deepEqual(previewCredits(w,cost),{earned:20,purchased:5,shortfall:0})
 assert.deepEqual(previewCredits(w,10),{earned:10,purchased:0,shortfall:0})
 assert.deepEqual(previewCredits(w,40),{earned:20,purchased:10,shortfall:10})
})
test('reject invalid balance, debt, suspended wallets and unsafe amounts',()=>{
 for(const patch of [{status:'frozen'},{refundDebtUnits:1},{playCredits:-1},{holoCredits:NaN}])
  assert.throws(()=>previewCredits({...w,...patch},25))
 for(const n of [0,1.2,Infinity,2**54])assert.throws(()=>previewCredits(w,n))
})
