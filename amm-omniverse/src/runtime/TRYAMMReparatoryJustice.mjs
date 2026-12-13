import {prepareLegalMatterReview} from './TRYAMMLegalMatterReview.mjs'
// Curated research starting points, not live legal advice or eligibility determinations.
const entry=(id,kind,url,scope)=>Object.freeze({id,kind,url,scope})
export const REPARATORY_JUSTICE_SOURCES=Object.freeze([
 entry('un-remedy-60-147','un-guidelines','https://docs.un.org/A/RES/60/147','international'),
 entry('un-african-descent-report','un-report','https://searchlibrary.ohchr.org/record/31778','international'),
 entry('ohchr-complaints','procedure-information','https://complaints.ohchr.org/','international'),
 entry('ohchr-special-procedures','procedure-information','https://spsubmission.ohchr.org/en','international'),
 entry('illinois-reparations-commission','domestic-statute','https://www.ilga.gov/documents/legislation/ilcs/documents/002004050K405-540.htm','US-IL')
])
export const REMEDY_CATEGORIES=Object.freeze(['restitution','compensation','rehabilitation','satisfaction','non-repetition'])
const id=v=>typeof v==='string'&&/^[A-Za-z0-9_-]{1,100}$/.test(v)
const kinds=new Set(['archive','land-record','court-record','oral-history','economic-study','official-policy'])
export function prepareReparatoryJusticeReview(input={}){
 const {matterId,jurisdiction,ownerId,revision,nowMs,deadlines=[],evidence=[],historicalReferences=[],remedies=[],authorityRef=null,authorityType='unconfirmed',consentRef=null}=input
 if(!Array.isArray(historicalReferences)||historicalReferences.length>100||!Array.isArray(remedies)||remedies.length>5||new Set(remedies).size!==remedies.length||remedies.some(x=>!REMEDY_CATEGORIES.includes(x))||!['unconfirmed','proposal','guideline','enacted-program','court-order','settlement'].includes(authorityType)||authorityRef!==null&&!id(authorityRef)||consentRef!==null&&!id(consentRef))throw Error('Invalid reparations review metadata')
 const seen=new Set()
 const references=historicalReferences.map(r=>{
  if(!r||!id(r.ref)||seen.has(r.ref)||!kinds.has(r.kind)||typeof r.sha256!=='string'||!/^[a-f0-9]{64}$/.test(r.sha256))throw Error('Invalid or duplicate historical reference')
  seen.add(r.ref)
  return {ref:r.ref,kind:r.kind,sha256:r.sha256,provenanceVerified:false}
 })
 const matter=prepareLegalMatterReview({matterId,practice:'reparations',jurisdiction,ownerId,revision,nowMs,deadlines,evidence})
 const reviewNeeds=['independent-source-verification','legal-authority-and-jurisdiction-review','eligibility-and-causation-review','community-consultation','privacy-and-consent-review','qualified-counsel-review']
 if(!references.length)reviewNeeds.push('historical-evidence-needed')
 if(!consentRef)reviewNeeds.push('consent-reference-needed')
 if(!authorityRef||['unconfirmed','proposal','guideline'].includes(authorityType))reviewNeeds.push('enforceable-authority-not-established')
 return {schema:'tryamm.reparatory-justice-review.v1',matter,references,requestedRemedyCategories:[...remedies],authority:{type:authorityType,ref:authorityRef,verified:false},consentReferencePresent:Boolean(consentRef),consentVerified:false,researchSources:REPARATORY_JUSTICE_SOURCES.filter(s=>s.scope==='international'||s.scope===jurisdiction),reviewNeeds,eligibilityDetermined:false,compensationCalculated:false,awardAuthorized:false,filingAuthorized:false,unAffiliationVerified:false,requiresQualifiedCounsel:true}
}
