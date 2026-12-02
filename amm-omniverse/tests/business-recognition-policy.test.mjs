import test from 'node:test'
import assert from 'node:assert/strict'
import {recognitionFacts,reviewRecognitionFact} from '../src/commerce/businessRecognitionPolicy.mjs'
const asset={id:'photo-1',surface:'signage',consentId:'c',approvedForAi:true}
const consent={id:'c',authorizedBy:'Owner',scope:['signage'],permitsAiDraft:true}
const result={field:'sign_text',value:'Shop',confidence:.9,ownerDecision:'accepted',sourceAssetId:'fake'}
test('recognition cannot approve itself or spoof photo provenance',()=>{const [f]=recognitionFacts(asset,consent,[result]);assert.equal(f.ownerDecision,'pending');assert.equal(f.sourceAssetId,'photo-1');assert.equal(reviewRecognitionFact(f,'corrected','New shop').correctedValue,'New shop')})
test('revoked, unauthorized and out-of-scope capture rejected',()=>{for(const c of [{...consent,revokedAt:'now'},{...consent,scope:[]},{...consent,permitsAiDraft:false}])assert.throws(()=>recognitionFacts(asset,c,[result]));assert.throws(()=>recognitionFacts({...asset,containsPeople:true},consent,[result]))})
test('invalid fields and confidence rejected',()=>{assert.throws(()=>recognitionFacts(asset,consent,[{...result,field:'ethnicity'}]));assert.throws(()=>recognitionFacts(asset,consent,[{...result,confidence:2}]));assert.throws(()=>reviewRecognitionFact(result,'corrected',''))})
