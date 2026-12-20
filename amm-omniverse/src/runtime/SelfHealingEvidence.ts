// Browser-safe projection of an unauthenticated local repair report; never execute imported patches.
export const healingRecipe='ultron-legacy-command-prefix-v1'
export const healingSources=[
 {path:'src/runtime/JarvisLocalCommands.ts',before:'7447b29528a108f0d0107ebfa436fbc12d3af1046c41bd8333355b6d370282bf',after:'4c4c4f01d425e0f02e6fbd12dfbb5980ff31c5c379f77f30c7ed4b181d6adb56',check:'ultron-navigation'},
 {path:'src/runtime/JarvisRepairEvidence.ts',before:'5d6164fdc96160584b9a52212eb7c28626cd123d5673822337f7b44a07e5a372',after:'ba511d6e98fa91c4005454b286473988bafb659d4e4c605c4e578bd37f2025ee',check:'ultron-repair'},
] as const
export const healingChecks=['jarvis-navigation','ultron-navigation','ultron-aria','plain-navigation','jarvis-repair','ultron-repair','ultron-repair-alias','plain-repair','no-unknown-navigation','no-arbitrary-command','no-chained-command','no-release-authority'] as const
const statuses=['REPAIR_AVAILABLE','RECIPE_ALREADY_APPLIED','RUNNING','BLOCKED_UNRECOGNIZED_SOURCE','BLOCKED_SOURCE_CHANGED','BLOCKED_REGRESSION','VERIFIED_PROPOSAL','VERIFIED_ALREADY_FIXED'] as const
export type HealingEvidence={capturedAt:string;status:typeof statuses[number];baselinePassed:number|null;candidatePassed:number|null;rollbackReported:boolean}
const bad=():never=>{throw Error('Invalid self-healing evidence')}
const record=(v:unknown):Record<string,unknown>=>v&&typeof v==='object'&&!Array.isArray(v)?v as Record<string,unknown>:bad()
export function parseHealingEvidence(text:string):HealingEvidence{
 if(new TextEncoder().encode(text).byteLength>32*1024)return bad()
 const r=record(JSON.parse(text)),status=statuses.find(x=>x===r.status)
 if(r.schema!=='tryamm.self-healing.v1'||r.recipe!==healingRecipe||r.scope!=='two-pinned-command-modules'||!status||r.sourceWriteAuthority!==false||r.publishAuthority!==false||r.spendAuthority!==false||r.productionCertified!==false)return bad()
 const at=r.capturedAt
 if(typeof at!=='string'||!Number.isFinite(Date.parse(at))||new Date(at).toISOString()!==at)return bad()
 const files=r.sourceEvidence
 if(!Array.isArray(files)||!(files.length===0||files.length===healingSources.length))return bad()
 const changed=healingSources.filter((spec,index)=>{
  if(!files.length)return false
  const f=record(files[index])
  if(f.path!==spec.path||f.candidateSha256!==spec.after||typeof f.requiresChange!=='boolean'||f.beforeSha256!==(f.requiresChange?spec.before:spec.after))return bad()
  return f.requiresChange
 })
 function result(value:unknown){
  if(value===null)return null
  if(!Array.isArray(value)||value.length!==healingChecks.length)return bad()
  return value.map((c,i)=>{
   const item=record(c)
   if(item.check!==healingChecks[i]||typeof item.passed!=='boolean')return bad()
   return item.passed
  })
 }
 const baseline=result(r.baseline),candidate=result(r.candidate)
 const verified=status==='VERIFIED_PROPOSAL'||status==='VERIFIED_ALREADY_FIXED'
 const hasPatch=typeof r.patch==='string'&&r.patch.length>0
 const hasRollback=typeof r.rollback==='string'&&r.rollback.length>0
 if(hasPatch!==hasRollback||(!hasPatch&&(r.patch!==null||r.rollback!==null)))return bad()
 if(verified){
  if(files.length!==healingSources.length||!candidate?.every(Boolean)||!baseline)return bad()
  const failed=new Set<string>(changed.flatMap(spec=>spec.check==='ultron-navigation'?['ultron-navigation','ultron-aria']:['ultron-repair','ultron-repair-alias']))
  if(baseline.some((passed,i)=>passed===failed.has(healingChecks[i])))return bad()
  if((status==='VERIFIED_PROPOSAL')!==(changed.length>0)||hasPatch!==(status==='VERIFIED_PROPOSAL'))return bad()
 } else if(hasPatch)return bad()
 // Deliberately omit raw patch content, paths, instructions and arbitrary extra fields.
 return {capturedAt:at,status,baselinePassed:baseline?.filter(Boolean).length??null,candidatePassed:candidate?.filter(Boolean).length??null,rollbackReported:hasRollback}
}
export const healingCommands=['self healing status','repair proposal','rollback status'] as const
export type HealingCommand=typeof healingCommands[number]
export function resolveHealingCommand(text:string):HealingCommand|undefined{
 const c=text.trim().toLowerCase().replace(/^(?:jarvis|ultron)[, ]+/,'').replace(/[.!?]+$/,'').replace(/[-\s]+/g,' ')
 return healingCommands.find(x=>x===c)
}
export function answerHealingCommand(command:HealingCommand,evidence?:HealingEvidence):string{
 if(!evidence)return 'No local self-healing report imported. Run the isolated repair rehearsal in Founder Command Center and import its JSON. No source editing or publishing permission.'
 const prefix='Imported, unauthenticated repair record captured '+evidence.capturedAt+'. '
 const outcome=evidence.status.replace(/_/g,' ')
 switch(command){
  case 'self healing status':return prefix+outcome+(evidence.candidatePassed===null?' No completed candidate checks recorded.':'; '+evidence.candidatePassed+'/'+healingChecks.length+' candidate checks reported passing.')+' No live execution or production certification.'
  case 'repair proposal':return prefix+outcome+'. '+(evidence.status==='VERIFIED_PROPOSAL'?'A narrow two-module repair proposal was reported. Review its original local patch and exact hashes.':'No verified unapplied repair proposal established.')+' No source edit authorized.'
  case 'rollback status':return prefix+(evidence.rollbackReported?'Rollback patch reported in the original local file, not independently verified by this import.':'No rollback patch reported for this result.')+' No rollback or deployment initiated.'
 }
}
