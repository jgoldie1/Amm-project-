import {createHash} from 'node:crypto'
const HEX=/^[a-f0-9]{64}$/
const REV=/^[a-f0-9]{40}$/
const ID=/^[a-zA-Z0-9_-]{1,80}$/
const KINDS=new Set(['incident-detected','diagnosis-recorded','repair-proposed','regression-passed','regression-failed','recovery-observed','closure-approved'])
const ZERO='0'.repeat(64)
const valid=(v,re)=>typeof v==='string'&&re.test(v)
function normalize(event){
 if(!event||!valid(event.tenantId,ID)||!valid(event.serviceId,ID)||!valid(event.incidentFingerprint,HEX)||!valid(event.revision,REV)||!KINDS.has(event.kind)||!Number.isSafeInteger(event.observedAt)||event.observedAt<0||!valid(event.evidenceDigest,HEX))throw new TypeError('Invalid evidence event')
 return {tenantId:event.tenantId,serviceId:event.serviceId,incidentFingerprint:event.incidentFingerprint,revision:event.revision,kind:event.kind,observedAt:event.observedAt,evidenceDigest:event.evidenceDigest}
}
function digest(event,sequence,previousHash){
 return createHash('sha256').update(JSON.stringify(['tryamm-black-box-v1',sequence,previousHash,normalize(event)])).digest('hex')
}
// This is a tamper-evident hash chain, not a signature or durable database.
// The caller must authenticate evidence, authorize tenant scope, serialize writes,
// and independently preserve the trusted head and record count.
export function verifyBlackBox(records,{tenantId,incidentFingerprint,trustedHead,expectedCount}={}){
 if(!valid(tenantId,ID)||!valid(incidentFingerprint,HEX)||!Array.isArray(records)||records.length>10000)return {valid:false,anchored:false}
 if(trustedHead!==undefined&&(!valid(trustedHead,HEX)||!Number.isSafeInteger(expectedCount)||expectedCount!==records.length))return {valid:false,anchored:false}
 let previousHash=ZERO,lastTime=-1,serviceId=null
 try{
  for(let i=0;i<records.length;i++){
   const r=records[i],e=normalize(r)
   if(e.tenantId!==tenantId||e.incidentFingerprint!==incidentFingerprint||(serviceId!==null&&e.serviceId!==serviceId)||e.observedAt<lastTime||r.sequence!==i+1||r.previousHash!==previousHash||r.hash!==digest(e,i+1,previousHash))return {valid:false,anchored:false}
   previousHash=r.hash;lastTime=e.observedAt;serviceId=e.serviceId
  }
 }catch{return {valid:false,anchored:false}}
 if(trustedHead!==undefined&&previousHash!==trustedHead)return {valid:false,anchored:false}
 return {valid:true,anchored:trustedHead!==undefined,head:previousHash,count:records.length}
}
export function appendBlackBox(records,event,{trustedHead,expectedCount,now=Date.now()}={}){
 const e=normalize(event)
 if(!Number.isSafeInteger(now)||e.observedAt>now||!valid(trustedHead,HEX)||!Number.isSafeInteger(expectedCount))throw new TypeError('Trusted head and current time required')
 const prior=verifyBlackBox(records,{tenantId:e.tenantId,incidentFingerprint:e.incidentFingerprint,trustedHead,expectedCount})
 if(!prior.valid||records.length>=10000||(records.length&&(e.observedAt<records.at(-1).observedAt||e.serviceId!==records.at(-1).serviceId)))throw new TypeError('Invalid evidence chain')
 const sequence=records.length+1,previousHash=prior.head
 const record={...e,sequence,previousHash,hash:digest(e,sequence,previousHash)}
 return {record,head:record.hash,count:sequence,requiresAtomicPersistence:true,qocbAnchored:false}
}
export const BLACK_BOX_GENESIS=ZERO
