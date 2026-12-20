import {complianceControls,reviewComplianceEvidence} from './TRYAMMComplianceEvidence.mjs'
export const LEGAL_PRACTICE_PROFILES=Object.freeze(['patent','probate','copyright','trademark','trade-secret','contracts','employment','tax','international','litigation','biometric','construction','aerospace','regulatory','corporate','un-human-rights','reparations','civil-rights','land-property','public-records','nonprofit','humanitarian','indigenous-rights','immigration','disability-rights'])
const sources=Object.freeze({
 patent:'https://www.uspto.gov/patents/basics/patent-process-overview',
 trademark:'https://www.uspto.gov/trademarks/basics',
 copyright:'https://www.copyright.gov/registration/',
 probate:'https://www.illinoiscourts.gov/documents-and-forms/'
})
const id=v=>typeof v==='string'&&/^[A-Za-z0-9_-]{1,100}$/.test(v)
const time=v=>Number.isSafeInteger(v)&&v>=0&&v<=8640000000000000
// References only: never place inventions, wills, identities, case facts or privileged material here.
// Deadlines are supplied by counsel or official records, never calculated as legal deadlines.
export function prepareLegalMatterReview({matterId,practice,jurisdiction,ownerId,revision,nowMs,deadlines=[],evidence=[]}={}){
 if(!id(matterId)||!id(ownerId)||!LEGAL_PRACTICE_PROFILES.includes(practice)||typeof jurisdiction!=='string'||!/^[A-Z]{2}(?:-[A-Z0-9]{1,12}){0,2}$/.test(jurisdiction)||!time(nowMs)||!Array.isArray(deadlines)||deadlines.length>100)throw Error('Invalid legal matter metadata')
 const seen=new Set()
 const docket=deadlines.map(d=>{
  if(!d||!id(d.id)||seen.has(d.id)||!id(d.sourceRef)||!time(d.dueAtMs)||!['counsel','official-record','unconfirmed'].includes(d.sourceKind))throw Error('Invalid or duplicate deadline reference')
  seen.add(d.id)
  return {id:d.id,sourceRef:d.sourceRef,dueAtMs:d.dueAtMs,sourceKind:d.sourceKind,reviewStatus:d.sourceKind==='unconfirmed'?'CONFIRM_DEADLINE':d.dueAtMs<=nowMs?'URGENT_REVIEW':'UPCOMING_REVIEW',deadlineIndependentlyVerified:false}
 }).sort((a,b)=>a.dueAtMs-b.dueAtMs)
 const review=reviewComplianceEvidence({profile:practice,systemId:matterId,ownerId,revision,nowMs,evidence})
 const source=Object.hasOwn(sources,practice)&&(practice==='probate'?jurisdiction==='US-IL':jurisdiction==='US'||jurisdiction.startsWith('US-'))?sources[practice]:null
 return {schema:'tryamm.legal-matter-review.v1',matterId,practice,jurisdiction,officialStartingPoint:source,controls:complianceControls(practice),docket,review,confidentialContentAccepted:false,legalAdviceAuthorized:false,filingAuthorized:false,assetTransferAuthorized:false,externalCommunicationAuthorized:false,deadlineCalculated:false,requiresQualifiedCounsel:true,persistentStorageVerified:false}
}
