import test from 'node:test'
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {createRepairSnapshot,parseRepairSnapshot,resolveRepairCommand,answerRepairCommand,MAX_REPAIR_SNAPSHOT_BYTES} from '../src/runtime/JarvisRepairEvidence.ts'
import {recoverPreview} from '../scripts/quantum-repair-intelligence.mjs'
import {miner} from '../scripts/quantum-miner.mjs'
import {server} from '../scripts/quantum-server.mjs'
import {STREETVERSE_GLOBAL_CITIES as cities} from '../src/data/StreetVerseGlobalRegistry.ts'

const captured='2026-12-20T15:00:00.000Z'
const last={id:'a'.repeat(64),finished:captured,cities:2,visits:32}
const okAttempt={attempt:1,status:'VERIFIED_PREVIEW',verifiedDistricts:2,visits:32,issues:[]}
const generationIssue={district:'alpha',check:'generation',action:'REGENERATE_IN_ISOLATION',retry:true}
const badAttempt={attempt:1,status:'BLOCKED',verifiedDistricts:1,visits:16,issues:[generationIssue]}
const base=()=>({schema:'tryamm.jarvis-repair-snapshot.v1',scope:'synthetic-district-preview',capturedAt:captured,
 status:'VERIFIED_PREVIEW',attempts:[okAttempt],receipt:last,receiptCurrent:true,productionCertified:false,publishAuthority:false})
const parse=x=>parseRepairSnapshot(JSON.stringify(x))
test('Jarvis accepts exact spoken or typed commands',()=>{
 for(const [x,expected] of [['Jarvis, which districts failed?','repair failures'],['Repair STATUS!','repair status'],['show repair retries','repair retries'],['is streetverse ready to release','repair release status']])
  assert.equal(resolveRepairCommand(x),expected)
})
test('commands cannot launch builds, external tools or privilege changes',()=>{
 for(const x of ['deploy production','repair status and merge','start regression','retry now','__proto__','constructor','run rm -rf /','repair status; publish','turn off release protection'])
  assert.equal(resolveRepairCommand(x),undefined)
})
test('without a snapshot no live status is invented',()=>assert.match(answerRepairCommand('repair status'),/No repair snapshot.*No live connection/))
test('snapshot captures exact scope, counts and historic provenance',()=>{
 const s=parse(base());assert.equal(s.capturedAt,captured);assert.equal(s.receiptCurrent,true)
 assert.match(answerRepairCommand('repair status',s),/Not live or independently authenticated.*Synthetic preview reported verified/)
 assert.match(answerRepairCommand('repair release status',s),/Release authority is not granted.*physical iPhone/)
})
test('unknown raw fields and secrets do not survive projection',()=>{
 const s=parse({...base(),token:'PRIVATE_123',attempts:[{...okAttempt,stderr:'PRIVATE_123'}],receipt:{...last,token:'PRIVATE_123'}})
 assert(!JSON.stringify(s).includes('PRIVATE_123'))
})
for(const [n,change] of [
 ['wrong schema',x=>x.schema='other'],['real-world scope',x=>x.scope='production'],
 ['publication claim',x=>x.publishAuthority=true],['production certified claim',x=>x.productionCertified=true],
 ['bad date',x=>x.capturedAt='2026-02-31T15:00:00.000Z'],['missing receipt',x=>x.receipt=null],
 ['historical receipt marked current',x=>x.status='BLOCKED'],['invalid receipt hash',x=>x.receipt={...last,id:'bad'}],
 ['wrong visit count',x=>x.attempts=[{...okAttempt,visits:33}]],['untrusted instruction',x=>{x.status='BLOCKED';x.receiptCurrent=false;x.attempts=[{...badAttempt,issues:[{...generationIssue,action:'PUBLISH_NOW'}]}]}],
 ['bad district ID',x=>{x.status='BLOCKED';x.receiptCurrent=false;x.attempts=[{...badAttempt,issues:[{...generationIssue,district:'<script>'}]}]}],
 ['third attempt',x=>x.attempts=[okAttempt,okAttempt,okAttempt]],
 ['retry without generation fault',x=>x.attempts=[{...badAttempt,issues:[{district:'alpha',check:'npc',action:'INSPECT_NPC_SPAWN_AND_STOPS',retry:false}]},{...okAttempt,attempt:2}]],
 ['duplicate district issues',x=>{x.status='BLOCKED';x.receiptCurrent=false;x.attempts=[{...badAttempt,issues:[generationIssue,generationIssue]}]}],
])test('rejects '+n,()=>{const x=base();change(x);assert.throws(()=>parse(x))})
test('rejects malformed and oversized files',()=>{
 assert.throws(()=>parseRepairSnapshot('not json'));assert.throws(()=>parseRepairSnapshot(' '.repeat(MAX_REPAIR_SNAPSHOT_BYTES+1)))
})
test('blocked status preserves historical receipt without claiming current',()=>{
 const s=parse({...base(),status:'BLOCKED',attempts:[badAttempt,{...badAttempt,attempt:2}],receiptCurrent:false})
 assert.match(answerRepairCommand('repair status',s),/Regression blocked.*Previous receipt is historical/)
 assert.match(answerRepairCommand('repair failures',s),/alpha: regenerate in isolation/)
 assert.match(answerRepairCommand('repair retries',s),/One isolated retry was recorded.*No command can start/)
})
test('running and missing evidence snapshots stay unverified',()=>{
 const initial=createRepairSnapshot({busy:false,currentEvidence:false,last:null,lastDiagnosis:null},captured)
 assert.equal(initial.status,'UNVERIFIED')
 const running=createRepairSnapshot({busy:true,currentEvidence:false,last,lastDiagnosis:null},captured)
 assert.equal(running.status,'RUNNING');assert.equal(running.receiptCurrent,false)
 assert.match(answerRepairCommand('repair status',running),/was running.*historical/)
})
test('real loopback snapshot endpoint is read-only, redacted and rejects other origins',async t=>{
 const expectedIds=cities.map(c=>c.id),good=expectedIds.map(id=>({id,passed:true,visits:16,sha256:'b'.repeat(64)}))
 let ok=true,runs=0
 const engine=miner(async({onDiagnosis})=>{
  runs++
  const out=await recoverPreview({expectedIds,collect:async()=>({processOk:ok,report:{productionCertified:false,publishAuthority:false,
   rows:ok?good:[{id:expectedIds[0],passed:false,failedCheck:'navigation',error:'PRIVATE_LOG'},...good.slice(1)]}})})
  onDiagnosis(out.diagnosis);if(!out.rows)throw Error('blocked')
  return out.rows
 })
 const svc=server(engine).listen(0,'127.0.0.1');await once(svc,'listening');t.after(()=>{svc.closeAllConnections();svc.close()})
 const u='http://127.0.0.1:'+svc.address().port
 async function snapshot(){
  const r=await fetch(u+'/repair-evidence.json')
  assert.equal(r.status,200);assert.match(r.headers.get('content-disposition'),/attachment.*TRYAMM-Repair-Evidence/)
  assert.equal(r.headers.get('cache-control'),'no-store')
  const body=await r.text();assert(!body.includes('PRIVATE_LOG'));return parseRepairSnapshot(body)
 }
 assert.equal((await snapshot()).status,'UNVERIFIED');assert.equal(runs,0)
 const options={method:'POST',headers:{'X-TRYAMM':'local'}}
 assert.equal((await fetch(u+'/mine',options)).status,200)
 const successful=await snapshot();assert.equal(successful.status,'VERIFIED_PREVIEW');assert.equal(successful.receipt.cities,cities.length)
 ok=false;assert.equal((await fetch(u+'/mine',options)).status,500)
 const failed=await snapshot();assert.equal(failed.status,'BLOCKED');assert.equal(failed.receiptCurrent,false)
 assert.equal(failed.receipt.id,successful.receipt.id);assert.equal(runs,2)
 assert.equal((await fetch(u+'/repair-evidence.json',{headers:{Origin:'https://example.invalid'}})).status,403)
 assert.equal((await fetch(u+'/repair-evidence.json',{method:'POST'})).status,404)
 assert.equal(runs,2)
})
