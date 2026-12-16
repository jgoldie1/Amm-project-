import test from 'node:test'
import assert from 'node:assert/strict'
import {forexPractice} from '../src/runtime/quantumForexPractice.mjs'
test('uses correct entry ask exit bid and spreads',()=>{const r=forexPractice();assert.equal(r.pips,46);assert.equal(r.grossQuotePnl,4.6);assert.equal(r.entrySpreadPips,4);assert.equal(r.quoteCurrency,'USD');assert.equal(r.realMoney,false)})
test('unchanged bid and ask result in spread loss',()=>{const r=forexPractice({exitBid:1.0998,exitAsk:1.1002});assert.equal(r.pips,-4);assert.equal(r.grossQuotePnl,-.4)})
test('JPY pip and quote currency distinct from USD',()=>{const r=forexPractice({pair:'USDJPY',entryBid:150,entryAsk:150.02,exitBid:150.1,exitAsk:150.12});assert.equal(r.pips,8);assert.equal(r.grossQuotePnl,80);assert.equal(r.quoteCurrency,'JPY')})
test('invalid spreads and oversized units rejected',()=>{assert.throws(()=>forexPractice({entryBid:2,entryAsk:1}));assert.throws(()=>forexPractice({units:10001}));assert.throws(()=>forexPractice({exitBid:NaN}))})
