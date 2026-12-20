// Local synthetic-preview repair triage. No arbitrary commands, source edits, or release authority.
import {createHash} from 'node:crypto'

const checks=Object.freeze({
 generation:{action:'REGENERATE_IN_ISOLATION',retry:true},
 manifest:{action:'INSPECT_MANIFEST_AND_HASH',retry:false},
 geometry:{action:'INSPECT_GEOMETRY_AND_COLLISION',retry:false},
 npc:{action:'INSPECT_NPC_SPAWN_AND_STOPS',retry:false},
 navigation:{action:'INSPECT_ROUTE_AND_COLLISION',retry:false},
 saveReload:{action:'INSPECT_SAVE_AND_RESUME',retry:false},
})
const sha=/^[a-f0-9]{64}$/
const id=/^[a-z0-9-]+$/
const immutable=v=>{if(v&&typeof v==='object'){Object.values(v).forEach(immutable);Object.freeze(v)}return v}
const digest=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex')
const invalid=code=>({status:'BLOCKED',issues:[{district:null,check:'evidence',action:code,retry:false}],verifiedDistricts:0,visits:0})
const validIds=ids=>Array.isArray(ids)&&ids.length>0&&ids.length<=1000&&new Set(ids).size===ids.length&&ids.every(x=>typeof x==='string'&&id.test(x))

export function diagnose(result,expectedIds){
 if(!validIds(expectedIds))throw new Error('Invalid expected registry')
 const {report,processOk}=result??{}
 if(!report||report.productionCertified!==false||report.publishAuthority!==false||!Array.isArray(report.rows))
  return invalid('INSPECT_MISSING_OR_UNSAFE_REPORT')
 if(report.rows.length!==expectedIds.length)return invalid('INSPECT_INCOMPLETE_REGISTRY')
 const issues=[];let verifiedDistricts=0
 for(const [i,expected] of expectedIds.entries()){
  const row=report.rows[i]
  if(!row||row.id!==expected)return invalid('INSPECT_REGISTRY_IDENTITY')
  if(row.passed===true){
   if(row.visits!==16||typeof row.sha256!=='string'||!sha.test(row.sha256))return invalid('INSPECT_INVALID_DISTRICT_PROOF')
   verifiedDistricts++
  }else if(row.passed===false){
   const check=typeof row.failedCheck==='string'&&Object.hasOwn(checks,row.failedCheck)?row.failedCheck:'unknown'
   const policy=checks[check]??{action:'INSPECT_UNCLASSIFIED_FAILURE',retry:false}
   issues.push({district:expected,check,...policy})
  }else return invalid('INSPECT_INVALID_DISTRICT_PROOF')
 }
 // Both worker exit and complete report must agree. Never trust passing rows from a failed child.
 if(typeof processOk!=='boolean'||processOk!==(issues.length===0))return invalid('INSPECT_WORKER_EXIT_MISMATCH')
 return {status:issues.length?'BLOCKED':'VERIFIED_PREVIEW',issues,verifiedDistricts,visits:verifiedDistricts*16}
}

export async function recoverPreview({collect,expectedIds}){
 if(typeof collect!=='function'||!validIds(expectedIds))throw new Error('Invalid recovery input')
 const attempts=[]
 for(let attempt=1;attempt<=2;attempt++){
  let result
  try{result=await collect()}catch{result=null}
  const diagnosis=diagnose(result,expectedIds)
  attempts.push({attempt,...diagnosis})
  const retry=attempt===1&&diagnosis.issues.length>0&&diagnosis.issues.every(x=>x.retry===true)
  if(retry)continue
  const evidence={schema:'tryamm.quantum-repair.v1',scope:'synthetic-district-preview',attempts,
   status:diagnosis.status,retryUsed:attempt===2,productionCertified:false,publishAuthority:false,
   // Hash identifies this local evidence; it is not a signature or hardware proof.
   rowsDigest:diagnosis.status==='VERIFIED_PREVIEW'?digest(result.report.rows.map(({id,visits,sha256})=>({id,visits,sha256}))):null}
  return {diagnosis:immutable({...evidence,id:digest(evidence)}),
   rows:diagnosis.status==='VERIFIED_PREVIEW'?result.report.rows:null}
 }
 throw new Error('Unreachable repair state')
}
