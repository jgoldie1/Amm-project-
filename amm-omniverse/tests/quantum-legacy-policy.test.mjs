import test from 'node:test';
import assert from 'node:assert/strict';
import {assessLegacyAsset} from '../src/commerce/quantumLegacyPolicy.mjs';
const asset={assetId:'fixture',sourceReference:'fixture-source',ownershipEvidenceReference:'fixture-title',licenseEvidenceReference:'fixture-license',sha256:'a'.repeat(64),classification:'confidential',ownershipReviewed:true,licensesReviewed:true,authorshipReviewed:true,backupVerified:true};
test('complete metadata permits review only',()=>{const r=assessLegacyAsset(asset);assert.equal(r.eligibleForReview,true);assert.equal(r.transferAuthorized,false);assert.equal(r.publicationAuthorized,false)});
test('each missing field fails closed',()=>{for(const k of Object.keys(asset)){const r=assessLegacyAsset({...asset,[k]:undefined});assert.equal(r.eligibleForReview,false,k)}});
test('1000 malformed hash cases rejected',()=>{for(let i=0;i<1000;i++)assert.equal(assessLegacyAsset({...asset,sha256:'invalid-'+i}).eligibleForReview,false)});
test('malformed assets rejected',()=>{for(const a of [null,undefined,[],42,'asset'])assert.equal(assessLegacyAsset(a).eligibleForReview,false)});
