import {createHash,createPublicKey,verify} from 'node:crypto'
import {reviewComplianceEvidence} from '../amm-omniverse/src/runtime/TRYAMMComplianceEvidence.mjs'
const id=v=>typeof v==='string'&&/^[A-Za-z0-9_-]{1,100}$/.test(v)
const digest=b=>createHash('sha256').update(b).digest('hex')
const fields=['controlId','reviewerId','reviewerRole','artifactSha256','revision','systemId','reviewedAtMs','expiresAtMs','disposition']
export function evidenceSigningBytes({profile,ownerId,keyId,record}){
 if(!id(profile)||!id(ownerId)||!id(keyId)||!record||fields.some(k=>!Object.hasOwn(record,k)))throw Error('Invalid evidence envelope')
 return Buffer.from(JSON.stringify(['tryamm.compliance-signature.v1',profile,ownerId,keyId,...fields.map(k=>record[k])]),'utf8')
}
// Trusted local operator supplies the key registry separately from evidence.
// Key ownership, professional qualifications, artifact contents and legal conclusions
// require independent verification. Never use a claimant-provided registry as trusted.
export function verifySignedCompliance({profile,revision,systemId,ownerId,nowMs,envelopes=[],trustedReviewers=[],artifacts=[]}={}){
 if(!Array.isArray(envelopes)||envelopes.length>100||!Array.isArray(trustedReviewers)||trustedReviewers.length>100||!Array.isArray(artifacts)||artifacts.length>100)throw Error('Invalid evidence collection')
 const registry=new Map(),keyOwners=new Map()
 for(const r of trustedReviewers){
  if(!r||!id(r.keyId)||!id(r.reviewerId)||!id(r.reviewerRole)||!Array.isArray(r.systemIds)||r.systemIds.length>100||!r.systemIds.every(id)||registry.has(r.keyId)||typeof r.publicKeyPem!=='string'||r.publicKeyPem.length>512||!Number.isSafeInteger(r.validFromMs)||!Number.isSafeInteger(r.validUntilMs)||r.validUntilMs<=r.validFromMs||typeof r.revoked!=='boolean')throw Error('Invalid trusted key record')
  const key=createPublicKey(r.publicKeyPem)
  if(key.asymmetricKeyType!=='ed25519')throw Error('Unsupported reviewer key')
  const fingerprint=digest(key.export({type:'spki',format:'der'}))
  if(keyOwners.has(fingerprint)&&keyOwners.get(fingerprint)!==r.reviewerId)throw Error('Reviewer key shared across identities')
  keyOwners.set(fingerprint,r.reviewerId)
  registry.set(r.keyId,{...r,key})
 }
 const artifactHashes=new Set()
 let bytes=0
 for(const b of artifacts){
  if(!Buffer.isBuffer(b)||b.length<1||b.length>1024*1024)throw Error('Invalid local evidence artifact')
  bytes+=b.length
  if(bytes>8*1024*1024)throw Error('Artifact verification budget exceeded')
  artifactHashes.add(digest(b))
 }
 const records=envelopes.map(e=>{
  if(!e||!id(e.keyId)||typeof e.signatureHex!=='string'||!/^[a-f0-9]{128}$/.test(e.signatureHex)||!e.record)throw Error('Invalid signed evidence')
  return e.record
 })
 const review=reviewComplianceEvidence({profile,revision,systemId,ownerId,nowMs,evidence:records})
 const byControl=new Map(envelopes.map(e=>[e.record.controlId,e]))
 const results=review.results.map(c=>{
  const e=byControl.get(c.id),reasons=[...c.reasons]
  if(e){
   const key=registry.get(e.keyId),r=e.record
   if(!key||key.revoked||key.reviewerId!==r.reviewerId||key.reviewerRole!==r.reviewerRole||!key.systemIds.includes(systemId)||key.validFromMs>r.reviewedAtMs||key.validUntilMs<=nowMs)reasons.push('untrusted-or-out-of-scope-key')
   else if(!verify(null,evidenceSigningBytes({profile,ownerId,keyId:e.keyId,record:r}),key.key,Buffer.from(e.signatureHex,'hex')))reasons.push('invalid-signature')
   if(!artifactHashes.has(r.artifactSha256))reasons.push('artifact-bytes-not-verified')
  }
  return {controlId:c.id,status:reasons.length?'NEEDS_REVIEW':'SIGNATURE_AND_HASH_VALID',reasons}
 })
 const valid=results.filter(c=>c.status==='SIGNATURE_AND_HASH_VALID').length
 return {schema:'tryamm.signed-compliance-review.v1',systemId,revision,profile,results,valid,total:results.length,allSignaturesAndHashesValid:valid===results.length,registryIndependentlyAuthenticated:false,professionalQualificationsVerified:false,artifactSubstanceVerified:false,legalComplianceCertified:false,productionReleaseAuthorized:false,regulatedOperationAuthorized:false}
}
