import fs from 'node:fs'
import assert from 'node:assert/strict'

const service=fs.readFileSync(new URL('../src/services/aniyahPay.ts',import.meta.url),'utf8')
const rails=fs.readFileSync(new URL('../src/services/paymentRails.ts',import.meta.url),'utf8')
const hud=fs.readFileSync(new URL('../src/components/StreetVerseNextLevelHUD.tsx',import.meta.url),'utf8')
const center=fs.readFileSync(new URL('../src/components/AniyahPayCenter.tsx',import.meta.url),'utf8')

assert.match(service,/Math\.min\(5, Math\.max\(\.5, Number\(\(amount \* \.01\)\.toFixed\(2\)\)\)\)/,'Aniyah fee must be 1% with $0.50 minimum and $5 maximum')
assert.match(service,/\['flutterwave','paystack','fincra','kora','monnify','squad'\]/,'USD to NGN must retain a prioritized multi-provider corridor')
assert.match(service,/Real-money submission is disabled in the game client/,'Live money movement must stay server-side and gated')
for(const provider of ['stripe','flutterwave','paystack','monnify','moniepoint','remita','squad','opay','paga','tingg','fincra','kora','seerbit','mpesa']){
  assert.match(rails,new RegExp(`id:'${provider}'`),`${provider} adapter must be registered`)
}
assert.match(rails,/Adapter-ready does not mean live/,'Adapter registry must distinguish code readiness from live money movement')
assert.match(center,/OMNI PAYMENT ROUTER/,'Aniyah Pay must expose the global routing layer')
assert.match(center,/ADAPTER NETWORK/,'Aniyah Pay must expose adapter status')
assert.match(center,/No real money moved/,'Sandbox confirmation must never claim a live transfer')
assert.match(hud,/Aniyah Pay/,'StreetVerse HUD must launch Aniyah Pay')
assert.match(hud,/Holo Fon/,'StreetVerse HUD must retain Holo Fon access')

console.log('Aniyah Pay contract: PASS')

assert.match(service,/!Number\.isFinite\(amount\)/,'Non-finite amounts must be blocked')
assert.match(service,/Cross-border preview requires an explicit illustrative FX rate/)
assert.match(center,/if\(!quote\|\|!canConfirm\) return/,'Confirmation must enforce current valid quote')
assert.match(center,/function invalidateQuote\(\)/,'Quote changes must invalidate prior review')
assert.match(hud,/quantum-reality-3d\.html/,'Family worlds must have a HUD entry')

assert.match(service,/temporaryFounderShareBasisPoints:5000/,'Preserve founder-confirmed temporary 50% share')
assert.match(service,/temporaryBeneficiaryShareBasisPoints:5000/,'Preserve Aniyah temporary 50% share')
assert.match(service,/intendedBeneficiaryShareAfterTransitionBasisPoints:10000/)
assert.match(service,/customerPrincipalExcluded:true/)
assert.match(service,/automaticFamilyPooling:false/)
assert.match(service,/ownershipVerified:false, payoutAuthorized:false/)
assert.match(center,/Enterprise ownership plan/)

assert.match(service,/const provider = candidates\[0\] \?\? null/,'Unsupported quote must not show a default provider')
assert.match(center,/Illustrative exchange rate \(not live\)/)
assert.match(center,/fxRate:sourceCurrency===destinationCurrency\?1:Number\(illustrativeFx\)/)
assert.match(center,/quote.status==='quoted'\?\x60\$\{quote.destinationCurrency\}/,'Blocked quote must hide recipient estimate')

assert.match(service,/founderBasisPoints:5000,aniyahGrossBasisPoints:5000,familyResponsibilityFromAniyahBasisPoints:1000/)
assert.match(service,/const family=Math.floor\(aniyahGross\/10\)/)
assert.match(service,/const distributable=Math.max\(0,values\[0\]-obligations\)/)
assert.match(service,/taxesVerified:false,taxesPaid:false,payoutAuthorized:false/)

// Execute financial close behavioral checks during the existing smoke contract.
const {previewFinancialClose}=await import('../src/services/financialClosePreview.mjs')
const base={currency:'USD',enterprise:'cross-border',earnedFees:2000000,providerCosts:200000,refunds:100000,operatingCosts:100000,taxesAndReserves:300000}
const close=previewFinancialClose(base)
assert.equal(close.distributable,1300000)
assert.deepEqual([close.founder,close.beneficiary,close.family],[650000,585000,65000])
assert.equal(close.entries.reduce((sum,x)=>sum+x.amount,0),2700000)
assert.equal(close.payoutAuthorized,false)
assert.equal(close.taxesPaid,false)
assert.equal(close.missing.length,11)
for(const [enterprise,expected] of [['studio',[195000,1105000,0]],['domestic-before-transition',[650000,650000,0]],['domestic-after-transition',[0,1300000,0]]]){const c=previewFinancialClose({...base,enterprise});assert.deepEqual([c.founder,c.beneficiary,c.family],expected)}
const deficit=previewFinancialClose({...base,earnedFees:0});assert.equal(deficit.distributable,0);assert.equal(deficit.uncovered,700000);assert.ok(deficit.missing.includes('uncoveredObligations'))
for(const amount of [NaN,Infinity,-1,1.5,1e13])assert.throws(()=>previewFinancialClose({...base,earnedFees:amount}))
for(let n=0;n<100;n++){const c=previewFinancialClose({...base,earnedFees:700000+n});assert.equal(c.founder+c.beneficiary+c.family,c.distributable)}
assert.equal(previewFinancialClose({...base,evidence:Object.fromEntries(close.missing.map(k=>[k,true]))}).payoutAuthorized,false)
console.log('Financial close simulation behavioral checks: PASS')

assert.equal(close.evidenceVerified,false)
assert.equal(close.proposedDistributions.reduce((s,x)=>s+x.amount,0),close.distributable)
assert.ok(Object.isFrozen(close.proposedDistributions))
assert.equal(previewFinancialClose({...base,evidence:Object.fromEntries(close.missing.map(k=>[k,true]))}).evidenceVerified,false)
