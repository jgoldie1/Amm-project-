import {createHash} from 'node:crypto'
const ID=/^[a-zA-Z0-9_-]{1,80}$/
const HASH=/^[a-f0-9]{64}$/
const REV=/^[a-f0-9]{40}$/
const matches=(v,re)=>typeof v==='string'&&re.test(v)
const KINDS=new Set(['incident','repair','regression','recovery','antibody','compatibility'])
// Reference-only engineering memory. Authentication and durable storage belong
// to the authorized server adapter; hashes do not establish evidence truth.
export function prepareEngineeringMemory(record,{tenantId,now=Date.now()}={}){
 if(!record||!matches(tenantId,ID)||record.tenantId!==tenantId||!matches(record.serviceId,ID)||!KINDS.has(record.kind)||!matches(record.incidentFingerprint,HASH)||!matches(record.revision,REV)||!matches(record.evidenceDigest,HASH)||!matches(record.reviewId,ID)||!Number.isSafeInteger(now)||!Number.isSafeInteger(record.observedAt)||record.observedAt<0||record.observedAt>now)throw new TypeError('Invalid or unauthorized memory record')
 const normalized={tenantId,serviceId:record.serviceId,kind:record.kind,incidentFingerprint:record.incidentFingerprint,revision:record.revision,evidenceDigest:record.evidenceDigest,reviewId:record.reviewId,observedAt:record.observedAt}
 const memoryId=createHash('sha256').update(JSON.stringify(['tryamm-memory-v1',normalized])).digest('hex')
 return {...normalized,memoryId}
}
export function retrieveEngineeringMemory(records,{tenantId,serviceId,kind,revision,limit=20,now=Date.now()}={}){
 if(!matches(tenantId,ID)||!matches(serviceId,ID)||!KINDS.has(kind)||!matches(revision,REV)||!Number.isSafeInteger(limit)||limit<1||limit>100||!Array.isArray(records)||records.length>10000)throw new TypeError('Invalid memory query')
 const results=new Map()
 for(const record of records){
  if(record?.tenantId!==tenantId||record.serviceId!==serviceId||record.kind!==kind||record.revision!==revision)continue
  const normalized=prepareEngineeringMemory(record,{tenantId,now})
  if(normalized.memoryId!==record.memoryId)throw new TypeError('Memory integrity mismatch')
  results.set(normalized.memoryId,normalized)
 }
 return {records:[...results.values()].sort((a,b)=>b.observedAt-a.observedAt||a.memoryId.localeCompare(b.memoryId)).slice(0,limit),authenticatedStorageRequired:true,compatibilityConfirmed:false,automaticRepair:false}
}
