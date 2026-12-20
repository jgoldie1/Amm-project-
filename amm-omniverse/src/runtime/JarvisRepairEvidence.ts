// Shared, dependency-free snapshot contract for the local miner and Jarvis Local.
// Imported files are untrusted, point-in-time records, never a production gate or a live connection.
export const MAX_REPAIR_SNAPSHOT_BYTES=256*1024
export const repairCommands=[
 {command:'repair status',label:'Repair status'},
 {command:'repair failures',label:'Failed districts'},
 {command:'repair retries',label:'Retry history'},
 {command:'repair release status',label:'Release protection'},
] as const
export type RepairCommand=(typeof repairCommands)[number]['command']
type Issue={district:string|null;check:string;action:string;retry:boolean}
type Attempt={attempt:number;status:'BLOCKED'|'VERIFIED_PREVIEW';verifiedDistricts:number;visits:number;issues:Issue[]}
type Receipt={id:string;finished:string;cities:number;visits:number}
export type RepairSnapshot={
 schema:'tryamm.jarvis-repair-snapshot.v1';scope:'synthetic-district-preview';
 capturedAt:string;status:'RUNNING'|'BLOCKED'|'VERIFIED_PREVIEW'|'UNVERIFIED';
 attempts:Attempt[];receipt:Receipt|null;receiptCurrent:boolean;productionCertified:false;publishAuthority:false
}
const rules:Record<string,readonly string[]>={
 generation:['REGENERATE_IN_ISOLATION'],
 manifest:['INSPECT_MANIFEST_AND_HASH'],geometry:['INSPECT_GEOMETRY_AND_COLLISION'],
 npc:['INSPECT_NPC_SPAWN_AND_STOPS'],navigation:['INSPECT_ROUTE_AND_COLLISION'],
 saveReload:['INSPECT_SAVE_AND_RESUME'],unknown:['INSPECT_UNCLASSIFIED_FAILURE'],
 evidence:['INSPECT_MISSING_OR_UNSAFE_REPORT','INSPECT_INCOMPLETE_REGISTRY','INSPECT_REGISTRY_IDENTITY',
 'INSPECT_INVALID_DISTRICT_PROOF','INSPECT_WORKER_EXIT_MISMATCH'],
}
const bad=():never=>{throw new Error('Invalid repair evidence snapshot')}
function record(v:unknown):Record<string,unknown>{
 if(!v||typeof v!=='object'||Array.isArray(v))return bad()
 return v as Record<string,unknown>
}
function whole(v:unknown,max=1000):number{
 if(typeof v!=='number'||!Number.isInteger(v)||v<0||v>max)return bad()
 return v
}
function date(v:unknown):string{
 if(typeof v!=='string'||!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(v))return bad()
 const timestamp=Date.parse(v)
 if(!Number.isFinite(timestamp)||new Date(timestamp).toISOString()!==v)return bad()
 return v
}
function receipt(v:unknown):Receipt|null{
 if(v===null||v===undefined)return null
 const r=record(v)
 if(typeof r.id!=='string'||!/^[a-f0-9]{64}$/.test(r.id))return bad()
 const cities=whole(r.cities),visits=whole(r.visits,16000)
 if(!cities||visits!==cities*16)return bad()
 return {id:r.id,finished:date(r.finished),cities,visits}
}
function issue(v:unknown):Issue{
 const r=record(v)
 const {district,check,action,retry}=r
 if(typeof check!=='string'||!Object.prototype.hasOwnProperty.call(rules,check)||typeof action!=='string'||!rules[check].includes(action))return bad()
 if(district!==null&&(typeof district!=='string'||!/^[a-z0-9-]{1,80}$/.test(district)))return bad()
 if((check==='evidence')!==(district===null)||retry!==(check==='generation'))return bad()
 return {district,check,action,retry:retry===true} as Issue
}
function attempts(v:unknown):Attempt[]{
 if(!Array.isArray(v)||v.length>2)return bad()
 const items=v.map((x,i):Attempt=>{
  const r=record(x)
  if(r.attempt!==i+1||(r.status!=='BLOCKED'&&r.status!=='VERIFIED_PREVIEW')||!Array.isArray(r.issues)||r.issues.length>1000)return bad()
  const issues=r.issues.map(issue),verifiedDistricts=whole(r.verifiedDistricts),visits=whole(r.visits,16000)
  if(visits!==verifiedDistricts*16||(r.status==='BLOCKED')!==(issues.length>0))return bad()
  if(r.status==='VERIFIED_PREVIEW'&&verifiedDistricts===0)return bad()
  if(new Set(issues.map(x=>x.district)).size!==issues.length)return bad()
  if(verifiedDistricts+issues.length>1000)return bad()
  return {attempt:i+1,status:r.status,verifiedDistricts,visits,issues}
 })
 if(items.length===2&&(items[0].status!=='BLOCKED'||!items[0].issues.every(x=>x.retry)))return bad()
 return items
}
export function validateRepairSnapshot(v:unknown):RepairSnapshot{
 const r=record(v)
 if(r.schema!=='tryamm.jarvis-repair-snapshot.v1'||r.scope!=='synthetic-district-preview'||
    r.productionCertified!==false||r.publishAuthority!==false||typeof r.receiptCurrent!=='boolean')return bad()
 if(r.status!=='RUNNING'&&r.status!=='BLOCKED'&&r.status!=='VERIFIED_PREVIEW'&&r.status!=='UNVERIFIED')return bad()
 const capturedAt=date(r.capturedAt),history=attempts(r.attempts),last=history[history.length-1],lastReceipt=receipt(r.receipt)
 if((r.status==='VERIFIED_PREVIEW')!==r.receiptCurrent||(r.receiptCurrent&&!lastReceipt))return bad()
 if(r.status==='VERIFIED_PREVIEW'&&last&&(last.status!=='VERIFIED_PREVIEW'||lastReceipt?.cities!==last.verifiedDistricts))return bad()
 if(r.status==='BLOCKED'&&last?.status!=='BLOCKED')return bad()
 if(r.status==='UNVERIFIED'&&last?.status==='BLOCKED')return bad()
 // Whitelist output keys; raw logs, provider data, arbitrary instructions and extra fields are discarded.
 return {schema:'tryamm.jarvis-repair-snapshot.v1',scope:'synthetic-district-preview',capturedAt,
  status:r.status,attempts:history,receipt:lastReceipt,receiptCurrent:r.receiptCurrent,productionCertified:false,publishAuthority:false}
}
export function createRepairSnapshot(state:unknown,capturedAt=new Date().toISOString()):RepairSnapshot{
 const s=record(state)
 if(typeof s.busy!=='boolean'||typeof s.currentEvidence!=='boolean')return bad()
 const diagnosis=s.lastDiagnosis===null||s.lastDiagnosis===undefined?null:record(s.lastDiagnosis)
 if(diagnosis&&(diagnosis.productionCertified!==false||diagnosis.publishAuthority!==false))return bad()
 const isCurrent=!s.busy&&s.currentEvidence===true
 const status=s.busy?'RUNNING':isCurrent?'VERIFIED_PREVIEW':diagnosis?.status==='BLOCKED'?'BLOCKED':'UNVERIFIED'
 return validateRepairSnapshot({schema:'tryamm.jarvis-repair-snapshot.v1',scope:'synthetic-district-preview',
  capturedAt,status,attempts:diagnosis?.attempts??[],receipt:s.last??null,receiptCurrent:isCurrent,
  productionCertified:false,publishAuthority:false})
}
export function parseRepairSnapshot(text:string):RepairSnapshot{
 if(typeof text!=='string'||new TextEncoder().encode(text).byteLength>MAX_REPAIR_SNAPSHOT_BYTES)return bad()
 return validateRepairSnapshot(JSON.parse(text))
}
export function resolveRepairCommand(text:string):RepairCommand|undefined{
 const c=text.trim().toLowerCase().replace(/^(?:jarvis|ultron)[, ]+/,'').replace(/[.!?]+$/,'').replace(/\s+/g,' ')
 const alias:Record<string,RepairCommand>={
  'what is repair status':'repair status','show repair status':'repair status','which districts failed':'repair failures',
  'show failed districts':'repair failures','show repair retries':'repair retries','is streetverse ready to release':'repair release status',
 }
 return repairCommands.find(x=>x.command===c)?.command??(Object.prototype.hasOwnProperty.call(alias,c)?alias[c]:undefined)
}
export function answerRepairCommand(command:RepairCommand,snapshot?:RepairSnapshot):string{
 if(!snapshot)return 'No repair snapshot is loaded. Import a JSON snapshot downloaded from the local Quantum Repair dashboard. No live connection is established.'
 const at='Imported snapshot captured '+snapshot.capturedAt+'. Not live or independently authenticated. '
 const last=snapshot.attempts[snapshot.attempts.length-1]
 switch(command){
  case 'repair status':
   return at+(snapshot.status==='VERIFIED_PREVIEW'?'Synthetic preview reported verified at capture.':snapshot.status==='BLOCKED'?'Regression blocked.':snapshot.status==='RUNNING'?'Regression was running.':'No current verified preview at capture.')+
    (last?' '+last.verifiedDistricts+' verified districts.':snapshot.receiptCurrent&&snapshot.receipt?' '+snapshot.receipt.cities+' verified districts.':'')+
    (snapshot.receipt&&!snapshot.receiptCurrent?' Previous receipt is historical.':'')
  case 'repair failures':
   if(!last)return at+'No structured attempt evidence is recorded.'
   if(!last.issues.length)return at+'The last recorded attempt lists no district failures. Physical acceptance is separate.'
   return at+last.issues.length+' recorded issue(s). '+last.issues.slice(0,5).map(i=>(i.district??'Worker')+': '+i.action.toLowerCase().replace(/_/g,' ')).join('; ')+(last.issues.length>5?'; more issues in the snapshot.':'.')
  case 'repair retries':
   return at+(snapshot.attempts.length===2?'One isolated retry was recorded.':snapshot.attempts.length===1?'One attempt was recorded; no retry was recorded.':'No attempt history recorded.')+' No command can start a retry here.'
  case 'repair release status':
   return at+'Release authority is not granted. Synthetic preview evidence does not verify the production revision, security, or physical iPhone acceptance. Publishing is not available from Jarvis Local.'
 }
}
