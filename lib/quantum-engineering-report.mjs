import {createHash} from 'node:crypto'
import {writeFile,mkdir} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
import {collectEngineeringEvidence,compileEngineeringEvidence} from './quantum-press-ci-evidence.mjs'
const REPO='jgoldie1/Amm-project-'
const escape=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
export function renderEngineeringReport(evidence,{generatedAt}={}){
 if(!evidence||evidence.schema!=='tryamm.engineering-evidence.v1'||evidence.repository!==REPO||!Array.isArray(evidence.workflows)||evidence.workflows.length>200||typeof generatedAt!=='string'||!Number.isFinite(Date.parse(generatedAt)))throw Error('Invalid engineering report input')
 // Recompute displayed totals; never trust a supplied success summary or arbitrary source URL.
 const normalized=compileEngineeringEvidence({revision:evidence.revision,event:evidence.event,totalCount:evidence.workflows.length,runs:evidence.workflows.map(w=>({id:w.runId,workflow_id:w.workflowId,run_number:1,run_attempt:1,head_sha:evidence.revision,event:evidence.event,name:w.name,status:w.status,conclusion:w.conclusion}))})
 if(normalized.distinctWorkflows!==evidence.workflows.length)throw Error('Repeated workflow identity')
 const payload={...normalized,generatedAt:new Date(generatedAt).toISOString()}
 const json=JSON.stringify(payload,null,2)+'\n'
 const sha256=createHash('sha256').update(json).digest('hex')
 const {passed,failed,pending,other}=normalized.counts
 const rows=normalized.workflows.map(w=>'<tr><td>'+escape(w.name)+'</td><td>'+escape(w.conclusion??w.status)+'</td><td><a href="'+escape(w.sourceUrl)+'">Run '+w.runId+'</a></td></tr>').join('')
 const html='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>TRYAMM Engineering Evidence</title><style>body{font:16px/1.6 system-ui,sans-serif;color:#172338;background:#f6f8fb;margin:0}main{max-width:960px;margin:auto;padding:24px}h1{line-height:1.15}header,section{background:white;border:1px solid #d4dce6;border-radius:12px;padding:20px;margin-bottom:16px}dl{display:grid;grid-template-columns:repeat(auto-fit,minmax(125px,1fr));gap:12px}dd{margin:0;font-size:28px;font-weight:700}table{width:100%;border-collapse:collapse}th,td{text-align:left;padding:10px;border-bottom:1px solid #d4dce6;overflow-wrap:anywhere}code{overflow-wrap:anywhere}a{color:#145b9c}caption{text-align:left;font-weight:600}@media(max-width:500px){main{padding:12px}header,section{padding:12px}th,td{padding:6px}}</style></head><body><main><header><p>TRYAMM | Quantum Research Evidence</p><h1>Engineering verification report</h1><p><strong>Draft for human review — not a production certification.</strong></p><p>Repository: '+REPO+'<br>Revision: <code>'+escape(normalized.revision)+'</code><br>Event: '+escape(normalized.event)+'<br>Collected: '+escape(payload.generatedAt)+'</p></header><section><h2>Latest listed workflow results</h2><dl><div><dt>Passed</dt><dd>'+passed+'</dd></div><div><dt>Failed</dt><dd>'+failed+'</dd></div><div><dt>Pending</dt><dd>'+pending+'</dd></div><div><dt>Other</dt><dd>'+other+'</dd></div></dl><p>'+normalized.distinctWorkflows+' distinct listed workflows. '+(normalized.allListedWorkflowsPassed?'All listed workflows passed.':'Not all listed workflows passed.')+'</p><p>Counts are workflow outcomes, not individual test cases, customer metrics, revenue, independent certification or proof of production readiness.</p></section><section><h2>Source records</h2><table><caption>Latest listed workflow outcomes</caption><thead><tr><th scope="col">Workflow</th><th scope="col">Outcome</th><th scope="col">Source</th></tr></thead><tbody>'+rows+'</tbody></table></section><section><h2>Evidence integrity and limitations</h2><p>JSON SHA-256: <code>'+sha256+'</code></p><p>The fingerprint identifies the companion report data; it does not establish authorship or truth. Required-check coverage, physical-device acceptance and publication authority need separate review. No investor or customer results are asserted.</p></section></main></body></html>'
 return {html,json,sha256,publicationAuthorized:false}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 try{
  const [revision,event='pull_request']=process.argv.slice(2)
  const evidence=await collectEngineeringEvidence({revision,event,token:process.env.GITHUB_TOKEN})
  if(!evidence.distinctWorkflows)throw Error('No evidence available')
  const report=renderEngineeringReport(evidence,{generatedAt:new Date().toISOString()})
  await mkdir('engineering-evidence-report',{recursive:true})
  await writeFile('engineering-evidence-report/report.html',report.html)
  await writeFile('engineering-evidence-report/evidence.json',report.json)
  await writeFile('engineering-evidence-report/evidence.sha256',report.sha256+'  evidence.json\n')
 }catch{process.stderr.write('Engineering report generation failed.\n');process.exitCode=1}
}
