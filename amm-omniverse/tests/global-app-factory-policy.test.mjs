import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {PACKAGE_IDENTITIES,RELEASE_TARGETS,reviewPackage} from '../src/quantum-character-engine/globalAppFactoryPolicy.mjs'
const sourceRevision='a'.repeat(40), signer='b'.repeat(64)
const base={product:'tryamm',target:'android',packageId:PACKAGE_IDENTITIES.tryamm,sourceRevision,testedRevision:sourceRevision,artifactSha256:'c'.repeat(64),artifactIntegrityVerified:true,deviceAccepted:true,securityReviewed:true,providerApproved:true,ownerApproved:true,signingVerified:true,expectedSignerSha256:signer,actualSignerSha256:signer}
test('complete evidence permits independent review only',()=>{
 const r=reviewPackage(base)
 assert.equal(r.status,'independent-release-review-required')
 assert.equal(r.publicationAuthorized,false)
 assert.equal(r.signingAuthorized,false)
})
test('each platform requires identity and integrity evidence',()=>{
 for(const target of RELEASE_TARGETS) {
  assert.equal(reviewPackage({...base,target}).status,'independent-release-review-required')
  assert.equal(reviewPackage({...base,target,artifactIntegrityVerified:false}).status,'blocked')
 }
 for(const change of [{product:'unknown'},{packageId:'wrong'},{target:'unknown'},{testedRevision:'d'.repeat(40)},{artifactSha256:'invalid'},{deviceAccepted:false},{securityReviewed:false},{providerApproved:false},{ownerApproved:false}])assert.equal(reviewPackage({...base,...change}).status,'blocked')
})
test('native packages require verified matching certificate',()=>{
 for(const target of RELEASE_TARGETS.filter(x=>x!=='web')){
  assert.equal(reviewPackage({...base,target,actualSignerSha256:'d'.repeat(64)}).status,'blocked')
  assert.equal(reviewPackage({...base,target,signingVerified:false}).status,'blocked')
 }
 assert.equal(reviewPackage({...base,target:'web',signingVerified:false}).status,'independent-release-review-required')
})
test('Android signing is restricted and temporary key cleaned',()=>{
 const workflow=readFileSync(new URL('../../.github/workflows/tryamm-android-candidate.yml',import.meta.url),'utf8')
 assert.ok(workflow.includes("if: github.ref == 'refs/heads/main' && github.event_name == 'workflow_dispatch'"))
 for(const token of ['contents: read','umask 077','mktemp','trap','-storepass:env ANDROID_KEYSTORE_PASSWORD','-keypass:env ANDROID_KEY_PASSWORD','jarsigner -verify'])assert.ok(workflow.includes(token),token)
})
