import {createHash} from 'node:crypto'

// Stable incident identity: only fixed, non-sensitive service and failure codes.
const SERVICES=new Set(['security','backend','financial','regression','recovery'])
const FAILURE_CODES=new Set(['unavailable','rate-limited','regression-failed','security-failed','restore-failed','evidence-missing','evidence-stale'])
export function incidentIdentity({service,code}={}){
 if(!SERVICES.has(service)||!FAILURE_CODES.has(code))throw new TypeError('Unsupported incident classification')
 const fingerprint=createHash('sha256').update('tryamm-incident-v1:'+service+':'+code).digest('hex')
 return {fingerprint,service,code,humanReviewRequired:true,containsCustomerData:false}
}
// Recommend actions only; persistence and notifications require authenticated integration.
export function recommendIncidentAction(event,existingOpenFingerprints=[]){
 const identity=incidentIdentity(event)
 if(!Array.isArray(existingOpenFingerprints))throw new TypeError('Invalid incident index')
 return {...identity,action:existingOpenFingerprints.includes(identity.fingerprint)?'update-existing':'open-new',automaticDeployment:false}
}
