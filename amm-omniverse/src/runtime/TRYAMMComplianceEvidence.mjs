// Internal review requirements, not legal determinations or release authorization.
const dimension=(id,label,reviewerRole)=>Object.freeze({id,label,reviewerRole})
export const QUALITY_DIMENSIONS=Object.freeze([
 dimension('functionality','Functional acceptance','qa'),
 dimension('reliability','Reliability and recovery','qa'),
 dimension('security','Security and access controls','security'),
 dimension('privacy','Privacy and data governance','privacy'),
 dimension('accessibility','Accessibility and device acceptance','qa'),
 dimension('performance','Measured performance and resource budgets','qa'),
 dimension('ai-assurance','AI accuracy, evidence and oversight','qa'),
 dimension('ip-license','Intellectual property and licensing','legal'),
 dimension('legal-compliance','Applicable legal and regulatory review','legal'),
 dimension('commercial','Delivery, billing and customer protection','product')
])
const specific=Object.freeze({
 general:[],
 ai:['model-register','provider-data-review','model-evaluation','human-oversight'],
 health:['health-role-review','health-data-isolation','vendor-agreements-review','clinical-professional-review','incident-response-review'],
 finance:['financial-activity-review','licensed-provider-review','risk-controls-review','payment-reconciliation'],
 youth:['age-and-consent-review','education-privacy-review','youth-safety-review'],
 creator:['asset-rights-review','payout-and-refund-review','advertising-disclosure-review'],
 fabrication:['qualified-engineering-review','machine-safety-review','materials-review','inspection-review']
})
export const COMPLIANCE_PROFILES=Object.freeze(Object.keys(specific))
const labels=Object.freeze({
 'model-register':'Model and intended-use inventory','provider-data-review':'Provider terms and data-flow review','model-evaluation':'Model evaluation and limitations','human-oversight':'Accountable human oversight',
 'health-role-review':'Health-data and legal role determination','health-data-isolation':'Health-data isolation','vendor-agreements-review':'Vendor agreements and applicability review','clinical-professional-review':'Qualified clinical review','incident-response-review':'Incident response and restore drill',
 'financial-activity-review':'Financial activity and licensing applicability review','licensed-provider-review':'Qualified provider review','risk-controls-review':'Financial risk controls','payment-reconciliation':'Payment and settlement reconciliation',
 'age-and-consent-review':'Age and consent safeguards','education-privacy-review':'Education privacy applicability review','youth-safety-review':'Youth safety testing',
 'asset-rights-review':'Asset and creator rights','payout-and-refund-review':'Payout, refund and reconciliation review','advertising-disclosure-review':'Advertising claims and disclosures',
 'qualified-engineering-review':'Qualified engineering review','machine-safety-review':'Machine safety and interlocks','materials-review':'Material qualification','inspection-review':'Independent inspection'
})
const legalSpecific=new Set(['health-role-review','vendor-agreements-review','financial-activity-review','licensed-provider-review','age-and-consent-review','education-privacy-review','asset-rights-review','advertising-disclosure-review','provider-data-review'])
export function complianceControls(profile){
 if(!Object.hasOwn(specific,profile))throw Error('Unknown compliance profile')
 return [...QUALITY_DIMENSIONS,...specific[profile].map(id=>dimension(id,labels[id],legalSpecific.has(id)?'legal':id==='clinical-professional-review'?'clinical':id==='qualified-engineering-review'||id==='inspection-review'||id==='materials-review'?'engineering':id==='health-data-isolation'?'privacy':id==='machine-safety-review'||id==='incident-response-review'?'security':'product'))]
}
const identifier=v=>typeof v==='string'&&/^[A-Za-z0-9_-]{1,100}$/.test(v)
const sha=(v,len)=>typeof v==='string'&&new RegExp('^[a-f0-9]{'+len+'}$').test(v)
export function reviewComplianceEvidence({profile,revision,systemId,ownerId,nowMs,evidence=[]}={}){
 if(!identifier(systemId)||!identifier(ownerId)||!sha(revision,40)||!Number.isSafeInteger(nowMs)||nowMs<0||!Array.isArray(evidence)||evidence.length>100)throw Error('Invalid compliance review')
 const controls=complianceControls(profile),known=new Set(controls.map(c=>c.id)),records=new Map()
 for(const e of evidence){
  if(!e||!known.has(e.controlId)||records.has(e.controlId)||!identifier(e.reviewerId)||!sha(e.artifactSha256,64)||!sha(e.revision,40)||!identifier(e.systemId)||!Number.isSafeInteger(e.reviewedAtMs)||e.reviewedAtMs<0||!Number.isSafeInteger(e.expiresAtMs)||e.expiresAtMs<=e.reviewedAtMs||!['PASS','FAIL','PENDING'].includes(e.disposition))throw Error('Invalid or duplicate evidence record')
  records.set(e.controlId,e)
 }
 const results=controls.map(c=>{
  const e=records.get(c.id),reasons=[]
  if(!e)reasons.push('missing-evidence')
  else{
   if(e.revision!==revision||e.systemId!==systemId)reasons.push('scope-mismatch')
   if(e.reviewedAtMs>nowMs||e.expiresAtMs<=nowMs)reasons.push('expired-or-future-review')
   if(e.reviewerId===ownerId||e.reviewerRole!==c.reviewerRole)reasons.push('independent-review-required')
   if(e.disposition!=='PASS')reasons.push('not-passed')
  }
  return {...c,status:reasons.length?'NEEDS_REVIEW':'EVIDENCE_METADATA_COMPLETE',reasons}
 })
 const complete=results.filter(r=>r.status==='EVIDENCE_METADATA_COMPLETE').length
 return {schema:'tryamm.compliance-evidence-review.v1',profile,systemId,revision,results,complete,total:results.length,metadataComplete:complete===results.length,authenticatedEvidenceVerified:false,legalComplianceCertified:false,productionReleaseAuthorized:false,regulatedOperationAuthorized:false,requiresIndependentHumanReview:true}
}
