import test from 'node:test'
import assert from 'node:assert/strict'
import {createFounderSnapshot,parseFounderSnapshot,resolveGuardianCommand,answerGuardianCommand,guardianGroups,buildReview,blockers} from '../src/runtime/FounderGuardians.ts'
import {createRepairSnapshot} from '../src/runtime/JarvisRepairEvidence.ts'
import {auditOriginalCast,inspectGlb} from '../scripts/founder-guardian-audit.mjs'
import {createHash} from 'node:crypto'
import {mkdtemp,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
const repair=createRepairSnapshot({busy:false,currentEvidence:false})
const cast=['bj-stubbs','jacobie-stubbs','lateasia-monroe'].map(id=>({id,status:'MISSING',joints:0,clips:0}))
const snapshot=(obs={})=>createFounderSnapshot(repair,cast,obs)
const sha='a'.repeat(40),old='b'.repeat(40)
test('15 unique commands accept voice and text prefixes',()=>{
 const commands=guardianGroups.flatMap(g=>g.commands)
 assert.equal(new Set(commands).size,15)
 for(const c of commands){assert.equal(resolveGuardianCommand(c),c);assert.equal(resolveGuardianCommand('Jarvis, '+c+'!'),c);assert.equal(resolveGuardianCommand('Ultron, '+c+'.'),c);assert.ok(answerGuardianCommand(c))}
})
test('unknown or destructive commands are never routed',()=>{for(const c of ['publish now','spend $50','ultron, deploy','constructor','__proto__'])assert.equal(resolveGuardianCommand(c),undefined)})
test('budget missing fails closed',()=>assert.match(buildReview(null),/HOLD/))
test('duplicate, worker, and budget violations each hold',()=>{
 const b={spentCents:1000,estimatedBuildCents:0,workers:2,duplicateBuild:false}
 assert.match(buildReview(b),/local no-cost review/)
 assert.match(buildReview({...b,duplicateBuild:true}),/duplicate/)
 assert.match(buildReview({...b,workers:4}),/three/)
 assert.match(buildReview({...b,spentCents:5001}),/planning target/)
 assert.match(buildReview({...b,estimatedBuildCents:1}),/authorization/)
})
test('unknown expenditure is not zero',()=>assert.match(answerGuardianCommand('budget status',snapshot()),/Actual spend is unknown/))
test('missing assets are not validated',()=>assert.match(answerGuardianCommand('check bj',snapshot()),/Asset missing/))
test('model metadata never proves likeness',()=>{
 const f=createFounderSnapshot(repair,[...cast.slice(0,1),{id:'jacobie-stubbs',status:'MATCHED',joints:19,clips:12},cast[2]])
 assert.match(answerGuardianCommand('check jacobie',f),/12 animation clips.*likeness.*unverified/)
})
test('invalid cast metadata is rejected',()=>assert.throws(()=>createFounderSnapshot(repair,[{...cast[0],status:'MATCHED'},cast[1],cast[2]])))
test('release stays held with no candidate or evidence',()=>assert.match(answerGuardianCommand('release status',snapshot()),/Release HOLD/))
test('stale physical checks do not count',()=>{
 const s=snapshot({candidateSha:sha,productionSha:old,checks:[{check:'joystick',revision:old,outcome:'PASS',kind:'physical-ios'}]})
 assert.deepEqual(blockers(s.observations,['joystick']),['joystick'])
 assert.match(answerGuardianCommand('release revision',s),/not established/)
})
test('matching physical checks count only for selected checks',()=>{
 const s=snapshot({candidateSha:sha,checks:[{check:'joystick',revision:sha,outcome:'PASS',kind:'physical-ios'}]})
 assert.deepEqual(blockers(s.observations,['joystick','overlay']),['overlay'])
})
test('CI cannot impersonate physical acceptance',()=>assert.throws(()=>snapshot({checks:[{check:'joystick',revision:sha,outcome:'PASS',kind:'ci'}]})))
test('duplicate and invalid checks rejected',()=>{
 const c={check:'ci',revision:sha,outcome:'PASS',kind:'ci'}
 assert.throws(()=>snapshot({checks:[c,c]}));assert.throws(()=>snapshot({candidateSha:'unknown'}))
})
test('snapshot import redacts extra fields and rejects authority escalation',()=>{
 const raw={...snapshot(),secret:'do not retain',observations:{...snapshot().observations,credential:'redacted'}}
 const parsed=parseFounderSnapshot(JSON.stringify(raw))
 assert.equal(parsed.secret,undefined);assert.equal(parsed.observations.credential,undefined)
 assert.throws(()=>parseFounderSnapshot(JSON.stringify({...raw,publishAuthority:true})))
 assert.throws(()=>parseFounderSnapshot(JSON.stringify({...raw,spendAuthority:true})))
})
test('world status preserves repair scope',()=>assert.match(answerGuardianCommand('world status',snapshot()),/No current verified preview/))
test('world next does not invent district',()=>assert.match(answerGuardianCommand('world next district',snapshot()),/No blocked district established/))
test('missing GLBs stay missing',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'guardian-cast-'))
 try{assert.ok((await auditOriginalCast(dir)).every(x=>x.status==='MISSING'))}finally{await rm(dir,{recursive:true,force:true})}
})
test('GLB validation checks header, hash, joint and animation metadata',()=>{
 const source={asset:{version:'2.0'},nodes:[{}],meshes:[{}],skins:[{joints:[0]}],animations:[{channels:[{sampler:0,target:{node:0}}],samplers:[{}]}]}
 const json=Buffer.from(JSON.stringify(source).padEnd(Math.ceil(JSON.stringify(source).length/4)*4,' '))
 const bytes=Buffer.alloc(20+json.length)
 bytes.writeUInt32LE(0x46546c67,0);bytes.writeUInt32LE(2,4);bytes.writeUInt32LE(bytes.length,8);bytes.writeUInt32LE(json.length,12);bytes.writeUInt32LE(0x4e4f534a,16);json.copy(bytes,20)
 const entry={id:'bj-stubbs',sizeBytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')}
 assert.deepEqual(inspectGlb(bytes,entry),{id:entry.id,status:'MATCHED',joints:1,clips:1})
 bytes[4]=1;assert.equal(inspectGlb(bytes,entry).status,'INVALID')
})
test('loopback guardian export is bounded, advisory and rejects cross-origin access',async()=>{
 const {server}=await import('../scripts/quantum-server.mjs')
 const app=server({state:()=>({busy:false,currentEvidence:false})})
 await new Promise((res,rej)=>{app.once('error',rej);app.listen(0,'127.0.0.1',res)})
 try{
  const url='http://127.0.0.1:'+app.address().port
  const page=await (await fetch(url)).text()
  assert.match(page,/founder-evidence.json/)
  const response=await fetch(url+'/founder-evidence.json')
  assert.equal(response.status,200)
  assert.equal(response.headers.get('cache-control'),'no-store')
  const record=parseFounderSnapshot(await response.text())
  assert.equal(record.spendAuthority,false);assert.equal(record.publishAuthority,false)
  assert.equal(record.characters.length,3)
  const cross=await fetch(url+'/founder-evidence.json',{headers:{Origin:'https://example.com'}})
  assert.equal(cross.status,403)
 }finally{await new Promise(resolve=>app.close(resolve))}
})
