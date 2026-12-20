import test from 'node:test'
import assert from 'node:assert/strict'
import {deriveMaintenance,maintenanceCommands,resolveMaintenanceCommand,answerMaintenanceCommand,MAINTENANCE_OBSERVATION_MAX_AGE_MS} from '../src/runtime/QuantumAutonomousMaintenance.ts'
import {createFounderSnapshot,parseFounderSnapshot} from '../src/runtime/FounderGuardians.ts'
import {createRepairSnapshot,validateRepairSnapshot} from '../src/runtime/JarvisRepairEvidence.ts'
import {server} from '../scripts/quantum-server.mjs'
const now=Date.parse('2026-12-20T15:00:00.000Z'),at=new Date(now).toISOString(),sha='a'.repeat(40),old='b'.repeat(40)
const repair=createRepairSnapshot({busy:false,currentEvidence:false},at)
const cast=['bj-stubbs','jacobie-stubbs','lateasia-monroe'].map(id=>({id,status:'MISSING',joints:0,clips:0}))
const snapshot=(obs={},r=repair,models=cast)=>createFounderSnapshot(r,models,obs)
const safeBudget={spentCents:1000,estimatedBuildCents:0,workers:2,duplicateBuild:false}
const allChecks=['joystick','handedness','vehicleExit','orientation','saveResume','overlay','ci','security','rollback'].map(check=>({check,revision:sha,outcome:'PASS',kind:check==='ci'?'ci':['security','rollback'].includes(check)?'review':'physical-ios'}))
const fresh={observedAt:at,candidateSha:sha,productionSha:sha,budget:safeBudget,checks:allChecks}
const has=(report,id)=>report.tasks.some(t=>t.id===id)
test('five new commands accept both names and punctuation; arbitrary actions rejected',()=>{
 for(const c of maintenanceCommands){assert.equal(resolveMaintenanceCommand('Jarvis, '+c+'.'),c);assert.equal(resolveMaintenanceCommand('Ultron, '+c+'!'),c);assert.ok(answerMaintenanceCommand(c,deriveMaintenance()))}
 for(const c of ['Ultron, publish','run a paid build','shell','constructor','maintenance status and deploy'])assert.equal(resolveMaintenanceCommand(c),undefined)
})
test('no evidence yields explicit hold and actionable missing-data tasks',()=>{
 const r=deriveMaintenance(undefined,undefined,now)
 assert.equal(r.releaseStatus,'HOLD');assert.equal(r.spendAuthority,false);assert.equal(r.publishAuthority,false)
 for(const id of ['budget-review','release-evidence','revision-match','physical-ios','cast-bj-stubbs','world-evidence'])assert.ok(has(r,id))
 assert.equal(r.observationFreshness,'UNKNOWN')
})
test('queue is deterministic and unique; counts agree',()=>{
 const r=deriveMaintenance(snapshot(fresh),undefined,now)
 assert.deepEqual(r,deriveMaintenance(snapshot(fresh),undefined,now))
 assert.equal(new Set(r.tasks.map(t=>t.id)).size,r.tasks.length)
 assert.equal(Object.values(r.counts).reduce((a,b)=>a+b,0),r.tasks.length)
 assert.deepEqual(r.tasks.map(t=>t.priority),r.tasks.map(t=>t.priority).sort())
})
test('verified imported observations reduce repair tasks but never authorize release',()=>{
 const r=deriveMaintenance(snapshot(fresh),undefined,now)
 assert.equal(r.observationFreshness,'FRESH')
 for(const id of ['budget-review','release-evidence','physical-ios','revision-match'])assert.equal(has(r,id),false)
 assert.ok(has(r,'release-review'));assert.equal(r.releaseStatus,'HOLD')
})
test('stale, missing and future observation timestamps cannot clear blockers',()=>{
 for(const observedAt of [null,new Date(now-MAINTENANCE_OBSERVATION_MAX_AGE_MS-1).toISOString(),new Date(now+1).toISOString()]){
  const r=deriveMaintenance(snapshot({...fresh,observedAt}),undefined,now)
  assert.ok(has(r,'budget-review'));assert.ok(has(r,'release-evidence'));assert.ok(has(r,'physical-ios'))
 }
})
test('invalid timestamp rejected; old snapshots without observation time still parse',()=>{
 assert.throws(()=>snapshot({...fresh,observedAt:'tomorrow'}))
 const parsed=parseFounderSnapshot(JSON.stringify(snapshot()))
 assert.equal(parsed.observations.observedAt,null)
})
test('unknown or stale revision checks cannot hide urgent blockers',()=>{
 const r=deriveMaintenance(snapshot({...fresh,productionSha:old,checks:allChecks.map(c=>({...c,revision:old}))}),undefined,now)
 assert.ok(has(r,'revision-match'));assert.ok(has(r,'release-evidence'));assert.ok(has(r,'physical-ios'))
})
test('failed CI and security stay visible even if revision matches',()=>{
 const r=deriveMaintenance(snapshot({...fresh,checks:allChecks.map(c=>c.check==='security'?{...c,outcome:'FAIL'}:c)}),undefined,now)
 assert.match(r.tasks.find(t=>t.id==='release-evidence').reason,/security/)
})
test('duplicate, excessive workers, over-budget, paid build each remains urgent',()=>{
 for(const budget of [{...safeBudget,duplicateBuild:true},{...safeBudget,workers:4},{...safeBudget,spentCents:5001},{...safeBudget,estimatedBuildCents:1}]){
  const r=deriveMaintenance(snapshot({...fresh,budget}),undefined,now)
  assert.equal(r.tasks.find(t=>t.id==='budget-review').priority,'P0')
 }
})
test('recent matched model metadata still requires real playback acceptance',()=>{
 const r=deriveMaintenance(snapshot(fresh,repair,[{id:cast[0].id,status:'MATCHED',joints:19,clips:8},...cast.slice(1)]),undefined,now)
 assert.match(r.tasks.find(t=>t.id==='cast-bj-stubbs').title,/Playback acceptance/)
})
test('running synthetic regression does not recommend duplicate',()=>{
 const r=deriveMaintenance(snapshot(fresh,createRepairSnapshot({busy:true,currentEvidence:false},at)),undefined,now)
 assert.match(r.tasks.find(t=>t.id==='world-running').next,/Do not start a duplicate/)
})
test('consumed retry never recommends another automatic job',()=>{
 const a={attempt:1,status:'BLOCKED',verifiedDistricts:0,visits:0,issues:[{district:'alpha',check:'generation',action:'REGENERATE_IN_ISOLATION',retry:true}]}
 const r=validateRepairSnapshot({...repair,status:'BLOCKED',attempts:[a,{...a,attempt:2}]})
 assert.match(deriveMaintenance(snapshot(fresh,r),undefined,now).tasks.find(t=>t.id==='world-blocked').next,/Retry already consumed/)
})
test('expired receipt cannot masquerade as new regression via fresh export',()=>{
 const receipt={id:'a'.repeat(64),finished:new Date(now-MAINTENANCE_OBSERVATION_MAX_AGE_MS-1).toISOString(),cities:1,visits:16}
 const r=validateRepairSnapshot({...repair,status:'VERIFIED_PREVIEW',receipt,receiptCurrent:true})
 assert.ok(has(deriveMaintenance(snapshot(fresh,r),undefined,now),'world-evidence'))
})
test('current verified receipt does not need duplicate district regression',()=>{
 const r=validateRepairSnapshot({...repair,status:'VERIFIED_PREVIEW',receipt:{id:'a'.repeat(64),finished:at,cities:1,visits:16},receiptCurrent:true})
 assert.equal(has(deriveMaintenance(snapshot(fresh,r),undefined,now),'world-evidence'),false)
})
test('existing dashboard offers queue on same server, read-only and no implicit regression',async()=>{
 let runs=0
 const s=server({state:()=>({busy:false,currentEvidence:false}),mine:async()=>{runs++}})
 await new Promise(resolve=>s.listen(0,'127.0.0.1',resolve))
 try{
  const base='http://127.0.0.1:'+s.address().port
  const page=await (await fetch(base)).text()
  assert.match(page,/Founder Command Center/);assert.match(page,/Quantum Autonomous Maintenance/);assert.match(page,/Run Super Regression/)
  const [a,b]=await Promise.all([fetch(base+'/maintenance.json'),fetch(base+'/maintenance.json')])
  for(const response of [a,b]){assert.equal(response.status,200);assert.equal(response.headers.get('cache-control'),'no-store');const r=await response.json();assert.equal(r.releaseStatus,'HOLD');assert.ok(r.tasks.length)}
  const cross=await fetch(base+'/maintenance.json',{headers:{Origin:'https://example.com'}});assert.equal(cross.status,403)
  const mutation=await fetch(base+'/maintenance.json',{method:'POST'});assert.equal(mutation.status,404)
  assert.equal(runs,0)
 }finally{await new Promise(resolve=>s.close(resolve))}
})
test('existing CI artifact export binds checkout SHA without claiming CI success',async()=>{
 const {exportMaintenance}=await import('../scripts/founder-maintenance-report.mjs')
 const {mkdtemp,readFile,rm}=await import('node:fs/promises')
 const {tmpdir}=await import('node:os')
 const {join}=await import('node:path')
 const dir=await mkdtemp(join(tmpdir(),'maintenance-export-'))
 try{
  const report=await exportMaintenance(dir,{revision:sha,now:at,audit:async()=>cast,observations:async()=>({...fresh,candidateSha:old,productionSha:old})})
  const snapshot=parseFounderSnapshot(await readFile(join(dir,'TRYAMM-Founder-Evidence.json'),'utf8'))
  assert.equal(snapshot.observations.candidateSha,sha)
  assert.equal(snapshot.observations.productionSha,null)
  assert.equal(snapshot.observations.checks.length,0)
  assert.equal(report.releaseStatus,'HOLD');assert.ok(has(report,'release-evidence'))
  assert.deepEqual(JSON.parse(await readFile(join(dir,'TRYAMM-Maintenance-Report.json'),'utf8')),report)
  const healing=JSON.parse(await readFile(join(dir,'TRYAMM-Self-Healing-Report.json'),'utf8'))
  assert.equal(healing.status,'VERIFIED_ALREADY_FIXED');assert.equal(healing.publishAuthority,false)
  const release=JSON.parse(await readFile(join(dir,'TRYAMM-Release-Factory-Report.json'),'utf8'))
  assert.equal(release.releaseStatus,'HOLD');assert.equal(release.expectedRevision,sha)
 }finally{await rm(dir,{recursive:true,force:true})}
})
