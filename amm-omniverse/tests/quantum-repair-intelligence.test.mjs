import test from 'node:test'
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {mkdir,writeFile,access} from 'node:fs/promises'
import {join} from 'node:path'
import {diagnose,recoverPreview} from '../scripts/quantum-repair-intelligence.mjs'
import {miner,regressionReport} from '../scripts/quantum-miner.mjs'
import {server} from '../scripts/quantum-server.mjs'
import {STREETVERSE_GLOBAL_CITIES as cities} from '../src/data/StreetVerseGlobalRegistry.ts'

const ids=['alpha','beta']
const rows=ids.map(id=>({id,passed:true,visits:16,sha256:'b'.repeat(64)}))
const result=(r=rows,processOk=r.every(x=>x.passed===true))=>({processOk,report:{productionCertified:false,publishAuthority:false,rows:r}})
const failed=check=>result([{id:'alpha',passed:false,failedCheck:check,error:'PRIVATE_TEST_TOKEN'},rows[1]])
const registryRows=cities.map(({id})=>({id,passed:true,visits:16,sha256:'b'.repeat(64)}))
test('full preview proof only, not release authority',()=>{
 const d=diagnose(result(),ids);assert.equal(d.status,'VERIFIED_PREVIEW');assert.equal(d.visits,32)
})
for(const [check,action] of Object.entries({
 generation:'REGENERATE_IN_ISOLATION',manifest:'INSPECT_MANIFEST_AND_HASH',
 geometry:'INSPECT_GEOMETRY_AND_COLLISION',npc:'INSPECT_NPC_SPAWN_AND_STOPS',
 navigation:'INSPECT_ROUTE_AND_COLLISION',saveReload:'INSPECT_SAVE_AND_RESUME',
 nonsense:'INSPECT_UNCLASSIFIED_FAILURE'
}))test('classifies '+check,()=>{
 const d=diagnose(failed(check),ids);assert.equal(d.status,'BLOCKED')
 assert.equal(d.issues[0].action,action);assert.equal(d.issues[0].retry,check==='generation')
 assert(!JSON.stringify(d).includes('PRIVATE_TEST_TOKEN'))
})
for(const [name,modify] of [
 ['missing report',r=>{r.report=null}],['unsafe publication',r=>{r.report.publishAuthority=true}],
 ['certified claim',r=>{r.report.productionCertified=true}],['duplicate district',r=>{r.report.rows=[rows[0],rows[0]]}],
 ['missing district',r=>{r.report.rows=[rows[0]]}],['partial visits',r=>{r.report.rows=[{...rows[0],visits:15},rows[1]]}],
 ['invalid SHA',r=>{r.report.rows=[{...rows[0],sha256:[]},rows[1]]}],['nonboolean exit',r=>{r.processOk='true'}],
 ['failed child despite passing rows',r=>{r.processOk=false}],['passing child despite failed district',r=>{r.report.rows=[{id:'alpha',passed:false,failedCheck:'generation'},rows[1]]}],
])test('rejects '+name,()=>{const r=result();modify(r);assert.equal(diagnose(r,ids).status,'BLOCKED')})
test('one successful isolated retry',async()=>{
 let count=0;const r=await recoverPreview({expectedIds:ids,collect:async()=>++count===1?failed('generation'):result()})
 assert.equal(count,2);assert.equal(r.diagnosis.retryUsed,true)
 assert.equal(r.diagnosis.status,'VERIFIED_PREVIEW');assert.equal(r.rows.length,2)
 assert.equal(r.diagnosis.publishAuthority,false);assert.match(r.diagnosis.id,/^[a-f0-9]{64}$/)
 assert(Object.isFrozen(r.diagnosis.attempts[0].issues))
 assert(!JSON.stringify(r.diagnosis).includes('PRIVATE_TEST_TOKEN'))
})
test('persistent generation fault retries once and blocks',async()=>{
 let count=0;const r=await recoverPreview({expectedIds:ids,collect:async()=>{count++;return failed('generation')}})
 assert.equal(count,2);assert.equal(r.rows,null);assert.equal(r.diagnosis.status,'BLOCKED')
})
test('geometry and mixed failures never retry automatically',async()=>{
 for(const r of [failed('geometry'),result([{id:'alpha',passed:false,failedCheck:'generation'},{id:'beta',passed:false,failedCheck:'npc'}])]){
  let count=0;const out=await recoverPreview({expectedIds:ids,collect:async()=>{count++;return r}})
  assert.equal(count,1);assert.equal(out.rows,null)
 }
})
test('missing report or thrown process cannot produce a receipt',async()=>{
 const r=await recoverPreview({expectedIds:ids,collect:async()=>{throw new Error('secret')}})
 assert.equal(r.rows,null);assert.equal(r.diagnosis.attempts.length,1);assert(!JSON.stringify(r).includes('secret'))
})
test('captures nonzero worker report and removes isolated directory',async()=>{
 let path;const report=failed('navigation').report
 const r=await regressionReport(async(_node,args,opts)=>{
  path=opts.cwd;assert.equal(args.length,1);assert(!args.includes('--stage'))
  const d=join(path,'test-results','registry-fixture');await mkdir(d,{recursive:true})
  await writeFile(join(d,'report.json'),JSON.stringify(report))
  throw new Error('child exited 1')
 })
 assert.equal(r.processOk,false);assert.deepEqual(r.report,report)
 await assert.rejects(access(path))
})
test('missing child report remains blocked and temporary data removed',async()=>{
 let path;const r=await regressionReport(async(_n,_a,o)=>{path=o.cwd})
 assert.equal(r.report,null);await assert.rejects(access(path))
})
test('successful receipt is historical after subsequent failed run',async()=>{
 let ok=true
 const m=miner(async({onDiagnosis})=>{
  if(ok)return registryRows
  const r=await recoverPreview({expectedIds:ids,collect:async()=>failed('geometry')})
  onDiagnosis(r.diagnosis);throw new Error('fixture blocked')
 })
 const first=await m.mine();assert.equal(m.state().currentEvidence,true)
 ok=false;await assert.rejects(m.mine())
 assert.equal(m.state().height,1);assert.equal(m.state().last.id,first.id)
 assert.equal(m.state().currentEvidence,false);assert.equal(m.evidence(),null)
 assert.equal(m.state().lastDiagnosis.status,'BLOCKED')
})
test('concurrent work cannot expose current evidence',async()=>{
 let release;let run=0;const m=miner(async()=>++run===1?registryRows:new Promise(r=>{release=r}))
 await m.mine();const next=m.mine();assert.equal(m.evidence(),null)
 await assert.rejects(m.mine(),/Busy/);release(registryRows);await next
 assert.equal(m.state().height,2);assert.equal(m.state().currentEvidence,true)
})
test('real loopback dashboard HTTP, blocked diagnosis and stale replay',async t=>{
 let ok=true
 const m=miner(async({onDiagnosis})=>{
  if(ok)return registryRows
  const r=await recoverPreview({expectedIds:ids,collect:async()=>failed('navigation')})
  onDiagnosis(r.diagnosis);throw Error('fixture')
 })
 const s=server(m).listen(0,'127.0.0.1');await once(s,'listening');t.after(()=>{s.closeAllConnections();s.close()})
 const u='http://127.0.0.1:'+s.address().port
 const html=await (await fetch(u)).text()
 assert.match(html,/Quantum Repair Intelligence/);assert.match(html,/Verified districts/);assert.match(html,/Release authority/)
 const source=await (await fetch(u+'/app.js')).text()
 new Function(source)
 const opts={method:'POST',headers:{'X-TRYAMM':'local'}}
 assert.equal((await fetch(u+'/mine',opts)).status,200)
 ok=false;const r=await fetch(u+'/mine',opts);assert.equal(r.status,500)
 const d=await r.json();assert.equal(d.lastDiagnosis.attempts[0].issues[0].action,'INSPECT_ROUTE_AND_COLLISION')
 assert.equal((await fetch(u+'/replay')).status,404)
 assert.equal((await (await fetch(u+'/health')).json()).currentEvidence,false)
 assert.equal((await fetch(u+'/mine',{method:'POST'})).status,403)
})

test('dashboard renderer distinguishes historical receipt and per-attempt failure',async t=>{
 const m=miner(async()=>registryRows);await m.mine()
 const s=server(m).listen(0,'127.0.0.1');await once(s,'listening');t.after(()=>{s.closeAllConnections();s.close()})
 const source=await (await fetch('http://127.0.0.1:'+s.address().port+'/app.js')).text()
 class Element{constructor(){this.children=[];this.textContent='';this.hidden=false}append(x){this.children.push(x)}replaceChildren(){this.children=[]}}
 const elements=new Map()
 const document={getElementById:id=>{if(!elements.has(id))elements.set(id,new Element());return elements.get(id)},createElement:()=>new Element()}
 // Isolate the real dashboard render function; do not make a second network request during setup.
 const render=new Function('document','fetch',source+';return render')(document,()=>new Promise(()=>{}))
 render(m.state())
 assert.equal(elements.get('state').textContent,'Verified preview')
 assert.equal(elements.get('replay').hidden,false)
 const r=await recoverPreview({expectedIds:ids,collect:async()=>failed('generation')})
 render({...m.state(),currentEvidence:false,lastDiagnosis:r.diagnosis})
 assert.equal(elements.get('state').textContent,'Blocked')
 assert.equal(elements.get('attempts').textContent,'2')
 assert.equal(elements.get('replay').hidden,true)
 assert.match(elements.get('receipt-state').textContent,/Historical/)
 const history=elements.get('history').children;assert.equal(history.length,2)
 assert.match(history[0].children[1].children[0].textContent,/alpha.*REGENERATE_IN_ISOLATION/)
})
