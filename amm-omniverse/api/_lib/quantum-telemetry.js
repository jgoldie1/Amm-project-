import {createHmac,timingSafeEqual} from 'node:crypto'
const LIMITS=Object.freeze({cpuPercent:100,memoryPercent:100,storagePercent:100,errorPercent:100,latencyMs:600000,trafficUtilizationPercent:10000})
const identifier=v=>typeof v==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(v)
const revision=v=>typeof v==='string'&&/^[a-f0-9]{40}$/.test(v)
// Fixed ordered representation: all accepted measurement fields are signed.
function canonical(record){
 if(!record||!identifier(record.tenantId)||!identifier(record.serviceId)||!identifier(record.sourceId)||!revision(record.revision)||!identifier(record.nonce)||!Number.isSafeInteger(record.observedAt))throw new TypeError('Invalid telemetry identity')
 const values=Object.keys(LIMITS).map(k=>{const v=record.metrics?.[k];if(!Number.isFinite(v)||v<0||v>LIMITS[k])throw new TypeError('Invalid telemetry metric');return v})
 return JSON.stringify(['tryamm-telemetry-v1',record.tenantId,record.serviceId,record.sourceId,record.revision,record.nonce,record.observedAt,...values])
}
function mac(record,key){if(!Buffer.isBuffer(key)||key.length<32)throw new TypeError('Invalid telemetry key');return createHmac('sha256',key).update(canonical(record)).digest()}
export function signTelemetry(record,key){return mac(record,key).toString('hex')}
// resolveSource must consult a server-managed registry, not a client-provided key.
// claimNonce must atomically reserve the scoped nonce in shared durable storage.
export async function acceptTelemetry(record,{resolveSource,claimNonce,expectedRevision,now=Date.now(),maxAgeMs=300000}={}){
 const reject=reason=>({accepted:false,reason})
 if(typeof resolveSource!=='function'||typeof claimNonce!=='function'||!revision(expectedRevision)||!Number.isSafeInteger(now)||!Number.isSafeInteger(maxAgeMs)||maxAgeMs<=0||maxAgeMs>900000)return reject('invalid-server-policy')
 try{canonical(record)}catch{return reject('invalid-record')}
 if(record.revision!==expectedRevision||record.observedAt>now||now-record.observedAt>maxAgeMs)return reject('stale-or-wrong-revision')
 if(typeof record.signature!=='string'||! /^[a-f0-9]{64}$/.test(record.signature))return reject('invalid-signature')
 try{
  const source=await resolveSource(record.sourceId,record.tenantId,record.serviceId)
  if(!source||source.enabled!==true||source.tenantId!==record.tenantId||source.serviceId!==record.serviceId||source.sourceId!==record.sourceId)return reject('unauthorized-source')
  if(!timingSafeEqual(mac(record,source.key),Buffer.from(record.signature,'hex')))return reject('invalid-signature')
  const nonceScope=JSON.stringify([record.tenantId,record.serviceId,record.sourceId,record.nonce])
  if(await claimNonce(nonceScope,record.observedAt+maxAgeMs+1)!==true)return reject('replay-or-unavailable')
  return {accepted:true,tenantId:record.tenantId,serviceId:record.serviceId,sourceId:record.sourceId,revision:record.revision,sample:{observedAt:record.observedAt,...Object.fromEntries(Object.keys(LIMITS).map(k=>[k,record.metrics[k]]))}}
 }catch{return reject('verification-unavailable')}
}
