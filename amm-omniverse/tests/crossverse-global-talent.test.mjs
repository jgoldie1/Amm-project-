import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {GLOBAL_AGENCY_REGIONS,GLOBAL_CREATOR_DESTINATIONS,planGlobalTalentExchange,reviewProviderRevenue} from '../src/runtime/CrossVerseGlobalTalentExchange.mjs'
const base={region:'Africa',lane:'creator',language:'sw',platform:'strimy',mode:'pk',profile:'low'}
test('six regions and 27 destinations support safe review-only opportunity plans',()=>{
 assert.equal(GLOBAL_AGENCY_REGIONS.length,6);assert.equal(new Set(GLOBAL_CREATOR_DESTINATIONS).size,27)
 for(const region of GLOBAL_AGENCY_REGIONS)for(const platform of GLOBAL_CREATOR_DESTINATIONS){
  const p=planGlobalTalentExchange({...base,region,platform,consent:true})
  assert.equal(p.delivery.targetKbps,500)
  for(const flag of ['consentVerified','providerAuthorized','contactAuthorized','broadcastAuthorized','translationAvailable','competitionAuthorized','sponsorAgreementVerified','settlementAuthorized','externalExecution'])assert.equal(p[flag],false)
 }
 assert.ok(planGlobalTalentExchange({...base,mode:'sponsorship'}).tasks.some(t=>t.includes('disclosure')))
 for(const x of [{region:'unknown'},{platform:'__proto__'},{language:'invalid'},{profile:'invalid'},{consent:'yes'}])assert.throws(()=>planGlobalTalentExchange({...base,...x}))
})
test('fictional provider revenue remains separated by currency and provider',()=>{
 const rows=[{platform:'clapper',currency:'USD',amountMinor:100,reference:'a'},{platform:'clapper',currency:'USD',amountMinor:200,reference:'b'},{platform:'clapper',currency:'JPY',amountMinor:300,reference:'c'},{platform:'strimy',currency:'USD',amountMinor:400,reference:'a'}]
 const r=reviewProviderRevenue(rows)
 assert.deepEqual(r.totals.map(t=>t.reportedMinor),[300,300,400]);assert.equal(r.fxConverted,false);assert.equal(r.payable,false);assert.equal(r.transferAuthorized,false)
 assert.throws(()=>reviewProviderRevenue([...rows,rows[0]]))
 for(const x of [{currency:'BAD'},{amountMinor:-1},{amountMinor:1.1},{reference:'https://example.com'}])assert.throws(()=>reviewProviderRevenue([{...rows[0],...x}]))
})
test('global talent planner is integrated into three existing surfaces',()=>{
 for(const component of ['CrossVerseCreatorEconomyCenter','StaysAgencyFamilyHub','LiveCenter'])assert.match(readFileSync(new URL('../src/components/'+component+'.tsx',import.meta.url),'utf8'),/<CrossVerseGlobalTalentPanel\/>/)
})
