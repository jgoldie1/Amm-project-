import test from 'node:test'
import assert from 'node:assert/strict'
import {compileRealityManifest} from '../api/_lib/quantum-reality-compiler.js'
import {prepareUnifiedProduction} from '../api/_lib/quantum-unified-production.js'
import {prepareIdeaToBusiness,CREATION_STAGES} from '../api/_lib/quantum-idea-to-business.js'
const tenantId='studio',h='a'.repeat(64),opts={tenantId,nowMs:500}
function fixture(){
 const production={tenantId,productionId:'business',canonDigest:h,assets:[{tenantId,assetId:'hero',kind:'character',contentDigest:h,rightsEvidenceDigest:h,allowedTargets:['movie']}],outputs:[{target:'movie',adapterId:'movie',adapterRevision:h,assetIds:['hero']}]}
 const productionInput={production,order:{tenantId,orderId:'order',clientId:'client',services:['feature-film'],deliverables:[{deliveryId:'one',target:'movie',profile:'mp4-hd',territory:'US',language:'en',localization:'original'}]},rights:{tenantId,clientId:'client',productionId:'business',manifestDigest:compileRealityManifest(production,{tenantId}).manifestDigest,evidenceDigest:h,expiresMs:1000,territories:['US'],languages:['en'],targets:['movie']}}
 return {productionInput,brief:{tenantId,businessId:'business',productionDigest:prepareUnifiedProduction(productionInput,opts).productionDigest,intentDigest:h,approvalEvidenceDigest:h},adapters:CREATION_STAGES.map(stage=>({stage,adapterId:stage,adapterRevision:h}))}
}
const receipt=(plan,stage)=>({tenantId,planDigest:plan.planDigest,stage,artifactDigest:h,validationEvidenceDigest:h,adapterRevision:h})
test('nine stages share one production identity; no automatic execution',()=>{const f=fixture(),p=prepareIdeaToBusiness(f,opts);assert.equal(p.stages.length,9);assert.deepEqual(p.nextReviewCandidates,['brief']);f.evidence=[receipt(p,'brief')];assert.deepEqual(prepareIdeaToBusiness(f,opts).nextReviewCandidates,['brand']);assert.equal(p.executionAuthorized,false)})
test('reject stale, foreign, duplicate and premature stage evidence',()=>{const f=fixture(),p=prepareIdeaToBusiness(f,opts);for(const e of [[receipt(p,'delivery')],[{...receipt(p,'brief'),tenantId:'other'}],[{...receipt(p,'brief'),adapterRevision:'b'.repeat(64)}],[receipt(p,'brief'),receipt(p,'brief')]]){f.evidence=e;assert.throws(()=>prepareIdeaToBusiness(f,opts),TypeError)}})
test('complete references still do not certify delivery or billing',()=>{const f=fixture(),p=prepareIdeaToBusiness(f,opts);f.evidence=CREATION_STAGES.map(s=>receipt(p,s));const r=prepareIdeaToBusiness(f,opts);assert.equal(r.allEvidenceReferencesPresent,true);assert.equal(r.deliveryAuthorized,false);assert.equal(r.billingAuthorized,false);assert.equal(r.requiresIndependentEvidenceVerification,true)})
