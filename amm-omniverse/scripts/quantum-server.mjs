import {createServer} from 'node:http'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {miner} from './quantum-miner.mjs'
import {createRepairSnapshot,MAX_REPAIR_SNAPSHOT_BYTES} from '../src/runtime/JarvisRepairEvidence.ts'

import {createFounderSnapshot,MAX_FOUNDER_BYTES} from '../src/runtime/FounderGuardians.ts'
import {auditOriginalCast,localObservations} from './founder-guardian-audit.mjs'
import {deriveMaintenance} from '../src/runtime/QuantumAutonomousMaintenance.ts'
import {inspectSelfHealing,rehearseSelfHealing} from './quantum-self-healing.mjs'
import {localReleaseReport} from './founder-release-factory.mjs'

const page=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>TRYAMM • Founder Command Center</title>
<style>
:root{color-scheme:dark;--bg:#0a1522;--panel:#142537;--ink:#e8f1f5;--muted:#a1b7c5;--green:#81e6bd;--amber:#f2ce86}
*{box-sizing:border-box}body{background:var(--bg);color:var(--ink);font:16px/1.55 system-ui;margin:0}main{max-width:900px;margin:auto;padding:clamp(16px,4vw,36px)}h1,h2,p{margin:0 0 12px}h1{font-size:clamp(1.8rem,5vw,2.7rem);line-height:1.12}h2{font-size:1.15rem}.intro{color:var(--muted)}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:22px 0}.panel{background:var(--panel);border:1px solid #34495c;border-radius:14px;padding:16px;margin:12px 0}.grid .panel{margin:0}.value{font-size:1.3rem;font-weight:700;overflow-wrap:anywhere}.label{color:var(--muted);font-size:.85rem}.warn{color:var(--amber)}button{background:var(--green);color:#062c25;font:bold 18px system-ui;width:100%;min-height:52px;padding:12px;border-radius:10px;border:0}button:disabled{opacity:.55}a{color:var(--green);display:block;padding:12px 0}a[hidden]{display:none}button:focus-visible,a:focus-visible{outline:3px solid #fff;outline-offset:3px}pre{white-space:pre-wrap;overflow-wrap:anywhere;font:14px/1.55 monospace;color:var(--muted)}meter{width:100%;height:24px}li{margin:6px 0;overflow-wrap:anywhere}#message{margin-top:12px}.attempt{border-top:1px solid #34495c;padding-top:10px;margin-top:10px}
</style></head><body><main>
<p class="label">TRYAMM / STREETVERSE · LOCAL DEVELOPMENT</p><h1>Founder Command Center</h1>
<p class="intro">Verify synthetic district previews, diagnose failures and retry transient generation faults once. No publishing, coins or billing.</p>
<div class="grid"><section class="panel"><div class="label">Regression</div><div class="value" id="state">Ready</div></section><section class="panel"><div class="label">Verified districts</div><div class="value" id="districts">—</div></section><section class="panel"><div class="label">Attempts</div><div class="value" id="attempts">—</div></section><section class="panel"><div class="label">Release authority</div><div class="value warn">None</div></section></div>
<section class="panel" aria-label="Quantum Autonomous Maintenance">
<h2>Quantum Autonomous Maintenance</h2>
<p id="maintenance-status" role="status">Maintenance evidence not loaded. Release HOLD.</p>
<button id="refresh-maintenance" type="button">Refresh guardian evidence</button>
<details open><summary style="min-height:48px;padding:12px 0">Prioritized maintenance queue</summary><ol id="maintenance-queue"></ol></details>
<p class="label">Local/imported evidence. No spending or publishing permission. One isolated retry only inside an explicitly started synthetic regression.</p></section>
<section class="panel" aria-label="Quantum Integration and Release Factory">
<h2>Quantum Integration &amp; Release Factory</h2>
<p id="factory-status" role="status">Release HOLD · evidence not loaded.</p>
<button id="refresh-release" type="button">Refresh release dossier</button>
<details><summary style="min-height:48px;padding:12px 0">Exact-revision product checklist</summary><ul id="factory-gates"></ul><p id="factory-history" class="label"></p></details>
<a href="/release-factory.json" download="TRYAMM-Release-Factory-Report.json">Download release dossier</a>
</section>
<section class="panel" aria-label="Quantum Self-Healing Engineering">
<h2>Quantum Self-Healing Engineering</h2>
<p id="self-healing-state" role="status">Checking known repair recipe…</p>
<button id="rehearse-repair" type="button">Run isolated repair rehearsal</button>
<p class="label">Fixed, digest-pinned command repair only. The rehearsal produces a proposal, tests and rollback evidence; it never changes this checkout or starts a cloud build.</p>
<a href="/self-healing.json" download="TRYAMM-Self-Healing-Report.json">Download current self-healing evidence</a>
</section>
<button id="run" type="button">Run Super Regression</button><p id="message" role="status" aria-live="polite">Connecting…</p>
<section class="panel"><h2>Quantum Repair Intelligence · Evidence</h2><p id="diagnosis">Run a regression to collect evidence.</p><div id="history"></div><a href="/repair-evidence.json" download="TRYAMM-Repair-Evidence.json">Download repair snapshot for Jarvis Local</a><a href="/founder-evidence.json" download="TRYAMM-Founder-Evidence.json">Download five-guardian evidence for Jarvis / Ultron</a><p class="label">Point-in-time record, not live release approval.</p></section>
<section class="panel"><h2>Verification receipt</h2><p id="receipt-state">No verified receipt yet.</p><label>Simulated qubit · zero outcomes<meter id="bar" max="1024" value="0"></meter></label><a id="replay" hidden href="/replay" download="StreetVerse-Replay.html">Download current route replay</a><pre id="result"></pre></section>
</main><script src="/app.js"></script></body></html>`
const app=`const get=id=>document.getElementById(id)
function render(data){
 const {last,busy,currentEvidence,lastDiagnosis}=data
 const attempts=lastDiagnosis?.attempts||[],latest=attempts.at(-1)
 get('state').textContent=busy?'Running':currentEvidence?'Verified preview':lastDiagnosis?.status==='BLOCKED'?'Blocked':'Not verified'
 get('districts').textContent=latest?String(latest.verifiedDistricts):currentEvidence&&last?String(last.cities):'—'
 get('attempts').textContent=attempts.length?String(attempts.length):'—'
 get('diagnosis').textContent=lastDiagnosis?(lastDiagnosis.retryUsed?'One isolated retry used. ':'')+(lastDiagnosis.status==='VERIFIED_PREVIEW'?'Synthetic preview verified. Physical and release checks remain separate.':'Blocked. Review the issues below.'):'No structured diagnosis yet.'
 get('history').replaceChildren()
 for(const a of attempts){
  const box=document.createElement('div');box.className='attempt'
  const heading=document.createElement('strong');heading.textContent='Attempt '+a.attempt+' · '+a.status+' · '+a.verifiedDistricts+' districts';box.append(heading)
  const list=document.createElement('ul')
  for(const issue of a.issues){const item=document.createElement('li');item.textContent=(issue.district||'Worker')+' · '+issue.check+' — '+issue.action;list.append(item)}
  if(a.issues.length)box.append(list)
  get('history').append(box)
 }
 get('replay').hidden=busy||!currentEvidence||!last
 get('receipt-state').textContent=last?(currentEvidence?'Current verified preview receipt.':'Historical receipt — not current evidence.'):'No verified receipt yet.'
 if(last){get('bar').value=last.histogram[0];get('result').textContent='Receipt '+last.id+'\\n'+last.cities+' districts · '+last.visits+' visits\\n'+last.finished}
 else {get('bar').value=0;get('result').textContent=''}
}
let refreshId=0
async function refreshMaintenance(){
 const id=++refreshId
 get('refresh-maintenance').disabled=true
 get('maintenance-queue').replaceChildren()
 get('maintenance-status').textContent='Reading local evidence… Release HOLD.'
 try{
  const response=await fetch('/maintenance.json')
  if(!response.ok)throw Error('Local evidence unavailable')
  const report=await response.json()
  if(id!==refreshId)return
  get('maintenance-status').textContent='Release HOLD · '+report.counts.P0+' urgent · '+report.counts.P1+' high-priority · '+report.counts.P2+' follow-up · observations '+report.observationFreshness.toLowerCase()+' · '+(report.evidenceCapturedAt||'no export')
  for(const item of report.tasks){
   const li=document.createElement('li'),title=document.createElement('strong'),reason=document.createElement('div'),next=document.createElement('div')
   title.textContent=item.priority+' · '+item.title
   reason.textContent=item.reason
   next.textContent=item.next
   li.append(title,reason,next);get('maintenance-queue').append(li)
  }
 }catch{if(id===refreshId)get('maintenance-status').textContent='Maintenance evidence unavailable. Release HOLD; no stale queue retained.'}
 finally{if(id===refreshId)get('refresh-maintenance').disabled=false}
}
async function refreshRelease(){
 const button=get('refresh-release')
 button.disabled=true
 get('factory-gates').replaceChildren()
 get('factory-history').textContent=''
 get('factory-status').textContent='Reading local release observations… Release HOLD.'
 try{
  const response=await fetch('/release-factory.json')
  if(!response.ok)throw Error('Release evidence unavailable')
  const r=await response.json()
  get('factory-status').textContent='Release HOLD · '+r.gates.filter(g=>g.state==='REPORTED_PASS').length+'/'+r.gates.length+' reported pass · '+(r.revisionMatch?'revision matches':'revision not bound')+' · '+r.freshness.toLowerCase()
  for(const g of r.gates){const li=document.createElement('li'),title=document.createElement('strong'),detail=document.createElement('div');title.textContent=g.name+' · '+g.state.replaceAll('_',' ');detail.textContent=g.detail;li.append(title,detail);get('factory-gates').append(li)}
  get('factory-history').textContent=r.historicalBranches.map(b=>'PR #'+b.pr+': '+b.successfulRuns+'/'+b.workflowRuns+' historical successful runs.').join(' ')+' Historical checks do not certify the current revision.'
 }catch{get('factory-status').textContent='Release evidence unavailable. HOLD; stale report cleared.'}
 finally{button.disabled=false}
}
async function checkRepair(start){
 const button=get('rehearse-repair')
 button.disabled=true
 get('self-healing-state').textContent=start?'Rehearsing the known local repair…':'Reading known recipe status…'
 try{
  const r=await fetch('/self-healing.json',start?{method:'POST',headers:{'X-TRYAMM':'local'}}:{})
  if(!r.ok)throw Error('Repair check unavailable or another local operation is running')
  const result=await r.json()
  const checks=result.candidate?.length
  get('self-healing-state').textContent=result.status.replaceAll('_',' ')+(checks?' · '+result.candidate.filter(c=>c.passed).length+'/'+checks+' candidate checks passed':'')+(result.rollback?' · rollback patch included':'')+' · no source-write or publish authority'
 }catch{get('self-healing-state').textContent='Repair evidence unavailable. No repair was authorized.'}
 finally{button.disabled=false}
}
async function request(start){
 get('run').disabled=true
 if(start)get('replay').hidden=true
 get('message').textContent=start?'Checking districts…':'Connecting…'
 try{
  const response=await fetch(start?'/mine':'/health',start?{method:'POST',headers:{'X-TRYAMM':'local'}}:{})
  const data=await response.json()
  if(!response.ok){
   const state=await (await fetch('/health')).json();render(state)
   const issue=state.lastDiagnosis?.attempts?.at(-1)?.issues?.[0]
   throw Error(response.status===409?'Already running.':issue?'Blocked: '+(issue.district||'worker')+' · '+issue.action:'Check failed. No new block.')
  }
  render(data)
  get('message').textContent=data.busy?'Running…':data.currentEvidence?'Preview verified.':data.lastDiagnosis?.status==='BLOCKED'?'Latest regression blocked.':'Ready for a new regression.'
 }catch(e){get('message').textContent=e.message}
 finally{get('run').disabled=false;void refreshMaintenance()}
}
get('refresh-release').onclick=()=>refreshRelease()
void refreshRelease()
get('rehearse-repair').onclick=()=>checkRepair(true)
void checkRepair(false)
get('refresh-maintenance').onclick=()=>refreshMaintenance()
get('run').onclick=()=>request(true)
request(false)`
export function server(engine=miner()){
 // Coalesce simultaneous read-only exports; each later explicit refresh takes a fresh audit.
 let inFlight,repairBusy=false,repairReceipt
 async function currentRepair(){
  const inspected=await inspectSelfHealing()
  if(repairBusy)return {...inspected,status:'RUNNING'}
  if(repairReceipt&&JSON.stringify(repairReceipt.sourceEvidence)===JSON.stringify(inspected.sourceEvidence)&&inspected.sourceEvidence.length>0)return repairReceipt
  repairReceipt=undefined
  return inspected
 }
 function founderEvidence(){
  if(!inFlight)inFlight=(async()=>{
   const [cast,observations]=await Promise.all([auditOriginalCast(),localObservations()])
   return createFounderSnapshot(createRepairSnapshot(engine.state()),cast,observations)
  })().finally(()=>{inFlight=undefined})
  return inFlight
 }
 return createServer(async(req,res)=>{
  const host='127.0.0.1:'+req.socket.localPort
  function send(code,data,type='application/json'){
   res.writeHead(code,{'Content-Type':type+'; charset=utf-8','Cache-Control':'no-store','Content-Security-Policy':"default-src 'self'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'",'X-Content-Type-Options':'nosniff'})
   res.end(typeof data==='string'?data:JSON.stringify(data))
  }
  if(req.headers.host!==host||(req.headers.origin&&req.headers.origin!=='http://'+host))return send(403,{})
  if(req.method==='GET'){
   if(req.url==='/')return send(200,page,'text/html')
   if(req.url==='/app.js')return send(200,app,'text/javascript')
   if(req.url==='/replay'){
    const rows=engine.evidence()
    if(!rows)return send(404,{error:'Run regression first'})
    try{
     const {render}=await import('./route-replay.mjs')
     const html=await render(rows)
     res.setHeader('Content-Disposition','attachment; filename="StreetVerse-Replay.html"')
     return send(200,html,'text/html')
    }catch{return send(500,{error:'Route verification failed'})}
   }
   if(req.url==='/repair-evidence.json'){
    try{
     const payload=JSON.stringify(createRepairSnapshot(engine.state()),null,2)
     if(Buffer.byteLength(payload)>MAX_REPAIR_SNAPSHOT_BYTES)return send(500,{error:'Repair snapshot unavailable'})
     res.setHeader('Content-Disposition','attachment; filename="TRYAMM-Repair-Evidence.json"')
     return send(200,payload)
    }catch{return send(500,{error:'Repair snapshot unavailable'})}
   }
   if(req.url==='/founder-evidence.json'){
    try{
     const payload=JSON.stringify(await founderEvidence(),null,2)
     if(Buffer.byteLength(payload)>MAX_FOUNDER_BYTES)return send(500,{error:'Guardian snapshot unavailable'})
     res.setHeader('Content-Disposition','attachment; filename="TRYAMM-Founder-Evidence.json"')
     return send(200,payload)
    }catch{return send(500,{error:'Guardian snapshot unavailable'})}
   }
   if(req.url==='/maintenance.json'){
    try{return send(200,deriveMaintenance(await founderEvidence()))}
    catch{return send(500,{error:'Maintenance evidence unavailable',releaseStatus:'HOLD'})}
   }
   if(req.url==='/release-factory.json'){
    try{return send(200,await localReleaseReport())}
    catch{return send(500,{error:'Release observation unavailable',releaseStatus:'HOLD'})}
   }
   if(req.url==='/self-healing.json'){
    try{return send(200,await currentRepair())}
    catch{return send(500,{error:'Repair evidence unavailable'})}
   }
   if(req.url==='/health')return send(200,engine.state())
  }
  if(req.method==='POST'&&req.url==='/self-healing.json'){
   if(req.headers['x-tryamm']!=='local')return send(403,{})
   if(repairBusy||engine.state().busy)return send(409,{})
   repairBusy=true
   try{
    // Cache only a completed verified result for exactly the same pinned sources.
    const inspected=await inspectSelfHealing()
    if(repairReceipt?.status.startsWith('VERIFIED_')&&inspected.sourceEvidence.length&&JSON.stringify(repairReceipt.sourceEvidence)===JSON.stringify(inspected.sourceEvidence))return send(200,repairReceipt)
    repairReceipt=await rehearseSelfHealing()
    return send(200,repairReceipt)
   }catch{return send(500,{error:'Rehearsal failed; source unchanged'})}
   finally{repairBusy=false}
  }
  if(req.method!=='POST'||req.url!=='/mine')return send(404,{})
  if(req.headers['x-tryamm']!=='local')return send(403,{})
  if(engine.state().busy||repairBusy)return send(409,{})
  try{await engine.mine();send(200,engine.state())}
  catch{send(500,{error:'Regression failed',lastDiagnosis:engine.state().lastDiagnosis})}
 })
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href)
 server().listen(8787,'127.0.0.1',()=>console.log('http://127.0.0.1:8787'))
