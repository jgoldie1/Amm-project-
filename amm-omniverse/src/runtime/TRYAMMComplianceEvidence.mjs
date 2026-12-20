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
const legalProfileControls=Object.freeze({
 "un-human-rights":["un-human-rights-review-1","un-human-rights-review-2","un-human-rights-review-3","un-human-rights-review-4"],
 "reparations":["reparations-review-1","reparations-review-2","reparations-review-3","reparations-review-4","reparations-review-5"],
 "civil-rights":["civil-rights-review-1","civil-rights-review-2","civil-rights-review-3"],
 "land-property":["land-property-review-1","land-property-review-2","land-property-review-3"],
 "public-records":["public-records-review-1","public-records-review-2","public-records-review-3"],
 "nonprofit":["nonprofit-review-1","nonprofit-review-2","nonprofit-review-3"],
 "humanitarian":["humanitarian-review-1","humanitarian-review-2","humanitarian-review-3"],
 "indigenous-rights":["indigenous-rights-review-1","indigenous-rights-review-2","indigenous-rights-review-3"],
 "immigration":["immigration-review-1","immigration-review-2","immigration-review-3"],
 "disability-rights":["disability-rights-review-1","disability-rights-review-2","disability-rights-review-3"],
 "patent":["patent-review-1","patent-review-2","patent-review-3","patent-review-4"],
 "probate":["probate-review-1","probate-review-2","probate-review-3","probate-review-4","probate-review-5"],
 "copyright":["copyright-review-1","copyright-review-2","copyright-review-3","copyright-review-4"],
 "trademark":["trademark-review-1","trademark-review-2","trademark-review-3"],
 "trade-secret":["trade-secret-review-1","trade-secret-review-2","trade-secret-review-3"],
 "contracts":["contracts-review-1","contracts-review-2","contracts-review-3"],
 "employment":["employment-review-1","employment-review-2","employment-review-3"],
 "tax":["tax-review-1","tax-review-2","tax-review-3"],
 "international":["international-review-1","international-review-2","international-review-3"],
 "litigation":["litigation-review-1","litigation-review-2","litigation-review-3"],
 "biometric":["biometric-review-1","biometric-review-2","biometric-review-3"],
 "construction":["construction-review-1","construction-review-2","construction-review-3"],
 "aerospace":["aerospace-review-1","aerospace-review-2","aerospace-review-3"],
 "regulatory":["regulatory-review-1","regulatory-review-2","regulatory-review-3"],
 "corporate":["corporate-review-1","corporate-review-2","corporate-review-3"]
})
const specific=Object.freeze({
 ...legalProfileControls,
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
 "un-human-rights-review-1":"Instrument legal status and state applicability review",
 "un-human-rights-review-2":"Mechanism mandate and admissibility review",
 "un-human-rights-review-3":"Consent and protection against reprisals review",
 "un-human-rights-review-4":"Domestic remedies and qualified counsel review",
 "reparations-review-1":"Historical evidence and provenance review",
 "reparations-review-2":"Applicable remedy or program authority review",
 "reparations-review-3":"Claimant consent and eligibility review",
 "reparations-review-4":"Causation and remedy methodology review",
 "reparations-review-5":"Independent community consultation and counsel review",
 "civil-rights-review-1":"Applicable civil rights protections review",
 "civil-rights-review-2":"Jurisdiction and remedy review",
 "civil-rights-review-3":"Evidence and retaliation safeguards review",
 "land-property-review-1":"Title and land records review",
 "land-property-review-2":"Inheritance and historical transfer review",
 "land-property-review-3":"Qualified property counsel review",
 "public-records-review-1":"Records authority and privacy review",
 "public-records-review-2":"Archive provenance and access review",
 "public-records-review-3":"Correction and dispute review",
 "nonprofit-review-1":"Entity and tax-exemption review",
 "nonprofit-review-2":"Restricted funding and governance review",
 "nonprofit-review-3":"Advocacy and fundraising rules review",
 "humanitarian-review-1":"Applicable conflict and humanitarian rules review",
 "humanitarian-review-2":"Protection and evidence handling review",
 "humanitarian-review-3":"Qualified legal review",
 "indigenous-rights-review-1":"Community authority and consent review",
 "indigenous-rights-review-2":"Applicable domestic and international instruments review",
 "indigenous-rights-review-3":"Land and cultural heritage review",
 "immigration-review-1":"Applicable status and jurisdiction review",
 "immigration-review-2":"Qualified representation review",
 "immigration-review-3":"Confidentiality and deadline review",
 "disability-rights-review-1":"Accessibility and accommodation review",
 "disability-rights-review-2":"Applicable rights and complaint pathways review",
 "disability-rights-review-3":"Qualified counsel review",
 "patent-review-1":"Invention disclosure and human inventorship review",
 "patent-review-2":"Prior-art search and patentability counsel review",
 "patent-review-3":"Ownership and assignment chain",
 "patent-review-4":"Disclosure and filing deadline review",
 "probate-review-1":"Jurisdiction and court authority review",
 "probate-review-2":"Will, trust and estate document inventory",
 "probate-review-3":"Executor or administrator authority review",
 "probate-review-4":"Estate asset, creditor and distribution accounting",
 "probate-review-5":"Court-confirmed deadline review",
 "copyright-review-1":"Human authorship and AI contribution review",
 "copyright-review-2":"Work provenance and ownership chain",
 "copyright-review-3":"Third-party rights and license review",
 "copyright-review-4":"Registration and deposit review",
 "trademark-review-1":"Brand ownership and clearance search",
 "trademark-review-2":"Goods and services classification review",
 "trademark-review-3":"Use evidence and filing review",
 "trade-secret-review-1":"Confidential information inventory",
 "trade-secret-review-2":"Access and confidentiality safeguards",
 "trade-secret-review-3":"Disclosure and departure review",
 "contracts-review-1":"Parties and signature authority review",
 "contracts-review-2":"Terms and obligations review",
 "contracts-review-3":"Renewal and termination review",
 "employment-review-1":"Worker classification and wage review",
 "employment-review-2":"Workplace privacy and accommodation review",
 "employment-review-3":"Hiring and employment policy review",
 "tax-review-1":"Tax jurisdiction and entity classification review",
 "tax-review-2":"Tax records and professional review",
 "tax-review-3":"Filing obligation and deadline review",
 "international-review-1":"Jurisdiction and cross-border applicability review",
 "international-review-2":"Cross-border data and export review",
 "international-review-3":"Local qualified counsel review",
 "litigation-review-1":"Conflict and representation review",
 "litigation-review-2":"Evidence preservation and access review",
 "litigation-review-3":"Court orders and verified deadline review",
 "biometric-review-1":"Biometric consent and purpose review",
 "biometric-review-2":"Retention and deletion review",
 "biometric-review-3":"Likeness and voice rights review",
 "construction-review-1":"Permit and land-use review",
 "construction-review-2":"Qualified design and inspection review",
 "construction-review-3":"Contractor and insurance review",
 "aerospace-review-1":"Vehicle classification and jurisdiction review",
 "aerospace-review-2":"Qualified engineering and operational approval review",
 "aerospace-review-3":"Safety and insurance review",
 "regulatory-review-1":"Applicable obligation and official-source review",
 "regulatory-review-2":"Change impact and accountable owner review",
 "regulatory-review-3":"Effective date and response review",
 "corporate-review-1":"Entity authority and ownership review",
 "corporate-review-2":"Governance and records review",
 "corporate-review-3":"Succession and asset transfer review",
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
 return [...QUALITY_DIMENSIONS,...specific[profile].map(id=>dimension(id,labels[id],(legalSpecific.has(id)||Object.hasOwn(legalProfileControls,profile))?'legal':id==='clinical-professional-review'?'clinical':id==='qualified-engineering-review'||id==='inspection-review'||id==='materials-review'?'engineering':id==='health-data-isolation'?'privacy':id==='machine-safety-review'||id==='incident-response-review'?'security':'product'))]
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
