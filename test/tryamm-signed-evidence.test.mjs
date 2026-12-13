import test from 'node:test'
import assert from 'node:assert/strict'
import {generateKeyPairSync,createHash,sign} from 'node:crypto'
import {evidenceSigningBytes,verifySignedCompliance} from '../lib/tryamm-signed-evidence.mjs'
import {complianceControls} from '../amm-omniverse/src/runtime/TRYAMMComplianceEvidence.mjs'
function fixture(){
 const keys=complianceControls('reparations').map(()=>generateKeyPairSync('ed25519'))
 const profile='reparations',ownerId='owner',systemId='synthetic-matter',revision='a'.repeat(40),nowMs=1000
 const artifact=Buffer.from('synthetic test evidence only')
 const artifactSha256=createHash('sha256').update(artifact).digest('hex')
 const trustedReviewers=complianceControls(profile).map((c,i)=>({keyId:'key-'+i,reviewerId:'reviewer-'+i,reviewerRole:c.reviewerRole,systemIds:[systemId],publicKeyPem:keys[i].publicKey.export({type:'spki',format:'pem'}),validFromMs:0,validUntilMs:2000,revoked:false}))
 const envelopes=complianceControls(profile).map((c,i)=>{
  const {keyId,reviewerId,reviewerRole}=trustedReviewers[i]
  const record={controlId:c.id,reviewerId,reviewerRole,artifactSha256,revision,systemId,reviewedAtMs:500,expiresAtMs:2000,disposition:'PASS'}
  return {keyId,record,signatureHex:sign(null,evidenceSigningBytes({profile,ownerId,keyId,record}),keys[i].privateKey).toString('hex')}
 })
 return {profile,ownerId,systemId,revision,nowMs,trustedReviewers,envelopes,artifacts:[artifact]}
}
test('real Ed25519 signatures and artifact hashes verify without certifying legal compliance',()=>{
 const r=verifySignedCompliance(fixture())
 assert.equal(r.valid,r.total)
 assert.equal(r.allSignaturesAndHashesValid,true)
 for(const flag of ['registryIndependentlyAuthenticated','professionalQualificationsVerified','artifactSubstanceVerified','legalComplianceCertified','productionReleaseAuthorized','regulatedOperationAuthorized'])assert.equal(r[flag],false)
})
test('modified signed data or missing artifact bytes cannot pass',()=>{
 const f=fixture();f.envelopes[0].record.expiresAtMs=3000
 const r=verifySignedCompliance(f)
 assert.ok(r.results[0].reasons.includes('invalid-signature'))
 assert.equal(r.valid,r.total-1)
 assert.equal(verifySignedCompliance({...fixture(),artifacts:[]}).valid,0)
})
test('revoked, expired, wrongly scoped and unregistered keys fail',()=>{
 for(const patch of [{revoked:true},{validUntilMs:1000},{systemIds:['different-matter']},{reviewerId:'someone-else'}]){
  const f=fixture();Object.assign(f.trustedReviewers[0],patch)
  assert.ok(verifySignedCompliance(f).results[0].reasons.includes('untrusted-or-out-of-scope-key'))
 }
 const f=fixture();f.trustedReviewers.shift()
 assert.equal(verifySignedCompliance(f).valid,f.envelopes.length-1)
})
test('signatures cannot be replayed across owner or profile',()=>{
 const f=fixture()
 assert.equal(verifySignedCompliance({...f,ownerId:'another-owner'}).valid,0)
})
test('duplicate records and invalid artifacts fail closed',()=>{
 const f=fixture()
 assert.throws(()=>verifySignedCompliance({...f,envelopes:[...f.envelopes,f.envelopes[0]]}))
 assert.throws(()=>verifySignedCompliance({...f,artifacts:[Buffer.alloc(1024*1024+1)]}))
})

test('same public key cannot represent multiple independent reviewers',()=>{
 const f=fixture();f.trustedReviewers[1].publicKeyPem=f.trustedReviewers[0].publicKeyPem
 assert.throws(()=>verifySignedCompliance(f),/shared across identities/)
})
