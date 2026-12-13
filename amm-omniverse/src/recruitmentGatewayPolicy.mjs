export const recruitmentChecks=Object.freeze(['employer-verification','tenant-isolation','consent','human-review','accessibility','retention','security','performance','legal-review'])
export function recruitmentReleaseEvidence(sha,evidence){
 const records=Array.isArray(evidence)?evidence:[]
 const missing=recruitmentChecks.filter(check=>!records.some(e=>e?.sha===sha&&e.check===check&&e.passed===true)||records.some(e=>e?.sha===sha&&e.check===check&&e.passed!==true))
 return {eligibleForIndependentReview:typeof sha==='string'&&/^[a-f0-9]{40}$/.test(sha)&&missing.length===0,missing,liveApplicationsEnabled:false,automaticHiring:false,gameDataTransfer:false}
}
export function recruitmentPerformanceProfile({saveData=false,online=true,effectiveType='unknown',reducedMotion=false}={}){
 const light=saveData||!online||reducedMotion||['slow-2g','2g','3g'].includes(effectiveType)
 return {mode:light?'text-first':'standard',avatarAutoload:false,backgroundPolling:false,pageSize:light?10:25,allowExplicitMediaPreview:online&&!light}
}
