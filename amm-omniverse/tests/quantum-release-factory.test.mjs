import test from 'node:test'
import assert from 'node:assert/strict'
import {parseReleaseObservation,deriveReleaseReport,releaseWorkflowGroups,acceptanceChecks,releaseFactoryCommands,resolveReleaseFactoryCommand,answerReleaseFactoryCommand} from '../src/runtime/QuantumReleaseFactory.ts'
import {server} from '../scripts/quantum-server.mjs'
const now=Date.parse('2026-12-20T15:00:00.000Z'),capturedAt=new Date(now).toISOString(),sha='a'.repeat(40),old='b'.repeat(40)
const success=(name,id)=>({id,name,status:'completed',conclusion:'success'})
const names=releaseWorkflowGroups.flatMap(g=>g.workflows)
const all=names.map((name,i)=>success(name,i+1))
const base=()=>({schema:'tryamm.release-factory-observation.v1',capturedAt,candidateSha:sha,branches:[{pr:939,headSha:old,draft:true,state:'open',relation:'ancestor',runs:all},{pr:970,headSha:old,draft:true,state:'open',relation:'ancestor',runs:all}],candidateCI:{revision:sha,events:['pull_request','push','workflow_dispatch'],runs:all},physicalIssue:{number:933,state:'closed'},acceptance:acceptanceChecks.map(check=>({check,revision:sha,outcome:'PASS'})),publishAuthority:false,spendAuthority:false})
const parse=x=>parseReleaseObservation(JSON.stringify(x))
const report=(x=base(),expected=sha,time=now)=>deriveReleaseReport(parse(x),expected,time)
const state=(r,name)=>r.gates.find(g=>g.name===name)?.state
test('all reported gates can qualify only for independent review, never release',()=>{
 const r=report()
 assert.equal(r.gates.length,14);assert.equal(r.readyForIndependentReview,true)
 assert.equal(r.releaseStatus,'HOLD');assert.equal(r.publishAuthority,false);assert.equal(r.spendAuthority,false)
})
test('no data produces explicit hold and unknown gates',()=>{
 const r=deriveReleaseReport()
 assert.equal(r.readyForIndependentReview,false);assert.equal(r.releaseStatus,'HOLD')
 assert.ok(r.gates.every(g=>g.state==='UNKNOWN'))
})
test('ancestor workflow successes never substitute for selected candidate CI',()=>{
 const x=base();x.candidateCI.runs=[]
 const r=report(x)
 assert.equal(r.historicalBranches[0].successfulRuns,all.length)
 for(const g of releaseWorkflowGroups)assert.equal(state(r,g.name),'BLOCKED')
 assert.equal(r.readyForIndependentReview,false)
})
test('no expected revision or a different one cannot satisfy any positive gate',()=>{
 for(const expected of [null,old]){
  const r=report(base(),expected)
  assert.equal(r.revisionMatch,false);assert.ok(r.gates.every(g=>g.state!=='REPORTED_PASS'));assert.equal(r.readyForIndependentReview,false)
 }
})
test('older or future-dated reports cannot qualify for review',()=>{
 for(const t of [now+24*60*60*1000+1,now-1]){
  const r=report(base(),sha,t);assert.equal(r.freshness,'STALE');assert.equal(r.readyForIndependentReview,false)
 }
})
test('incomplete CI queries fail closed',()=>{
 const x=base();x.candidateCI.events=['pull_request']
 assert.equal(state(report(x),'StreetVerse'),'UNKNOWN')
})
test('multiple distinct runs with same workflow name are ambiguous',()=>{
 const x=base();x.candidateCI.runs=[...all,success(names[0],999)]
 assert.match(report(x).gates.find(g=>g.name==='StreetVerse').detail,/ambiguous/)
 assert.equal(state(report(x),'StreetVerse'),'BLOCKED')
})
test('failed HoloGPT gate stays blocked despite StreetVerse passing',()=>{
 const x=base();x.candidateCI.runs=all.map(r=>r.name==='Super VQuantum HoloGPT Recovery'?{...r,conclusion:'failure'}:r)
 const r=report(x);assert.equal(state(r,'HoloGPT'),'BLOCKED');assert.equal(state(r,'StreetVerse'),'REPORTED_PASS')
})
test('physical issue open prevents clearance even with claimed passing test',()=>{
 const x=base();x.physicalIssue.state='open'
 assert.equal(state(report(x),'physical-ios'),'BLOCKED')
})
test('issue closure without exact-revision acceptance is not device evidence',()=>{
 const x=base();x.acceptance=x.acceptance.filter(v=>v.check!=='physical-ios')
 assert.equal(state(report(x),'physical-ios'),'UNKNOWN')
})
test('security, playback, and production evidence for earlier revision ignored',()=>{
 const x=base();x.acceptance=x.acceptance.map(v=>['security-review','character-playback','production-revision'].includes(v.check)?{...v,revision:old}:v)
 for(const g of ['security-review','character-playback','production-revision'])assert.equal(state(report(x),g),'UNKNOWN')
})
test('diverged integration branch explicitly blocks',()=>{
 const x=base();x.branches[0].relation='diverged'
 assert.equal(state(report(x),'Integration ancestry'),'BLOCKED')
})
test('invalid or duplicate input and authority escalation rejected',()=>{
 for(const patch of [x=>x.publishAuthority=true,x=>x.spendAuthority=true,x=>x.candidateCI.revision=old,x=>x.candidateCI.runs=[all[0],all[0]],x=>x.acceptance=[x.acceptance[0],x.acceptance[0]],x=>x.candidateCI.events=['unknown'],x=>x.candidateCI.runs=[{...all[0],status:'queued'}],x=>x.branches=[x.branches[0],x.branches[0]]]){const x=base();patch(x);assert.throws(()=>parse(x))}
})
test('raw fields dropped and malformed workflow text refused',()=>{
 const x=base();x.providerToken='never retain';x.candidateCI.rawLogs='secret';const r=parse(x)
 assert.equal(r.providerToken,undefined);assert.equal(r.candidateCI.rawLogs,undefined)
 assert.throws(()=>parse({...base(),candidateCI:{...base().candidateCI,runs:[{...all[0],name:'<script>'}]}}))
})
test('all three commands are read-only and support Jarvis/Ultron',()=>{
 for(const c of releaseFactoryCommands){assert.equal(resolveReleaseFactoryCommand('Jarvis, '+c),c);assert.equal(resolveReleaseFactoryCommand('Ultron, '+c+'!'),c);assert.match(answerReleaseFactoryCommand(c,report()),/Release HOLD/)}
 assert.equal(resolveReleaseFactoryCommand('Ultron, release now'),undefined)
})
test('same loopback dashboard exposes dossier without starting builds or accepting mutations',async t=>{
 let started=0
 const svc=server({state:()=>({busy:false,currentEvidence:false}),mine:async()=>{started++}})
 await new Promise(resolve=>svc.listen(0,'127.0.0.1',resolve))
 t.after(()=>new Promise(resolve=>svc.close(resolve)))
 const base='http://127.0.0.1:'+svc.address().port
 assert.match(await (await fetch(base)).text(),/Quantum Integration &amp; Release Factory/)
 const response=await fetch(base+'/release-factory.json')
 assert.equal(response.status,200);assert.equal(response.headers.get('cache-control'),'no-store')
 assert.equal((await response.json()).releaseStatus,'HOLD')
 assert.equal((await fetch(base+'/release-factory.json',{method:'POST',headers:{'X-TRYAMM':'local'}})).status,404)
 assert.equal((await fetch(base+'/release-factory.json',{headers:{Origin:'https://example.invalid'}})).status,403)
 assert.equal(started,0)
})
