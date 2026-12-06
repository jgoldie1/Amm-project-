import {createHash} from 'node:crypto'
import {prepareUnifiedProduction} from './quantum-unified-production.js'
const id=v=>typeof v==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(v)
const hash=v=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v)
const digest=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex')
export const CREATION_STAGES=Object.freeze(['brief','brand','website','storefront','game-scene','promotional-reel','localization','quote','delivery'])
const dependencies=Object.freeze({brief:[],brand:['brief'],website:['brand'],storefront:['website'],'game-scene':['brand'],'promotional-reel':['game-scene'],localization:['promotional-reel'],quote:['website','storefront','localization'],delivery:['quote']})
// Planning/evidence contract only. No arbitrary command execution, billing,
// deployment or authorization. Trusted adapters verify assets and permissions.
export function prepareIdeaToBusiness({productionInput,brief,adapters,evidence=[]},{tenantId,nowMs}={}){
 const production=prepareUnifiedProduction(productionInput,{tenantId,nowMs})
 if(!brief||brief.tenantId!==tenantId||!id(brief.businessId)||brief.productionDigest!==production.productionDigest||!hash(brief.intentDigest)||!hash(brief.approvalEvidenceDigest)||!Array.isArray(adapters)||adapters.length!==CREATION_STAGES.length||!Array.isArray(evidence)||evidence.length>CREATION_STAGES.length)throw new TypeError('Invalid business brief')
 const mapped=new Map()
 for(const a of adapters){
  if(!a||!CREATION_STAGES.includes(a.stage)||mapped.has(a.stage)||!id(a.adapterId)||!hash(a.adapterRevision))throw new TypeError('Invalid adapter reference')
  mapped.set(a.stage,{stage:a.stage,adapterId:a.adapterId,adapterRevision:a.adapterRevision})
 }
 const plan={tenantId,businessId:brief.businessId,productionDigest:production.productionDigest,intentDigest:brief.intentDigest,approvalEvidenceDigest:brief.approvalEvidenceDigest,stages:CREATION_STAGES.map(stage=>({...mapped.get(stage),dependsOn:[...dependencies[stage]]}))}
 const planDigest=digest(['tryamm-idea-business-v1',plan]),seen=new Map()
 for(const e of evidence){
  if(!e||e.tenantId!==tenantId||e.planDigest!==planDigest||!mapped.has(e.stage)||seen.has(e.stage)||!hash(e.artifactDigest)||!hash(e.validationEvidenceDigest)||e.adapterRevision!==mapped.get(e.stage).adapterRevision)throw new TypeError('Invalid stage evidence reference')
  seen.set(e.stage,{stage:e.stage,artifactDigest:e.artifactDigest,validationEvidenceDigest:e.validationEvidenceDigest})
 }
 for(const stage of seen.keys())if(dependencies[stage].some(d=>!seen.has(d)))throw new TypeError('Missing prerequisite evidence')
 return {...plan,planDigest,evidenceReferences:seen.size,missingStages:CREATION_STAGES.filter(s=>!seen.has(s)),nextReviewCandidates:CREATION_STAGES.filter(s=>!seen.has(s)&&dependencies[s].every(d=>seen.has(d))),allEvidenceReferencesPresent:seen.size===CREATION_STAGES.length,requiresIndependentEvidenceVerification:true,executionAuthorized:false,billingAuthorized:false,deliveryAuthorized:false,published:false}
}
