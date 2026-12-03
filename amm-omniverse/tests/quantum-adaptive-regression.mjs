// Quantum denotes dependency-aware software regression, not quantum computation.
import { spawnSync } from 'node:child_process'
import { writeFileSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
const root = fileURLToPath(new URL('../', import.meta.url))
const suites = [
  { id:'ledger', file:'platform-internal-chain-db.mjs', deps:[] },
  { id:'chain-boundary', file:'three-layer-blockchain-contract.mjs', deps:['ledger'] },
  { id:'ownership', file:'web3-ownership-settlement-contract.mjs', deps:['chain-boundary'] },
  { id:'fraud', file:'fraud-shield-contract.mjs', deps:['ownership'] },
  { id:'payout', file:'payout-protection-contract.mjs', deps:['ownership','fraud'] },
  { id:'shell', file:'app-release-convergence-contract.mjs', deps:[] },
  { id:'actions', file:'rp-action-search-bj-regression-contract.mjs', deps:['shell'] },
  { id:'commerce', file:'commerce-transaction-ledger-contract.mjs', deps:['ownership','shell'] },
  { id:'live', file:'creator-live-settlement-contract.mjs', deps:['commerce','payout'] },
  { id:'mobility', file:'mobility-blockchain-contract.mjs', deps:['chain-boundary','actions'] },
  {"id":"controller-security","file":"controller-security-pipeline-contract.mjs","deps":["shell"]},
  {"id":"ai-authority","file":"hologpt-action-authority-contract.mjs","deps":[]},
  {"id":"human-authority","file":"hologpt-human-authority-contract.mjs","deps":["ai-authority"]},
  {"id":"accessibility","file":"accessibility-handedness-intent-contract.mjs","deps":["shell"]},
  {"id":"nexus-access","file":"command-nexus-accessibility-contract.mjs","deps":["shell"]},
  {"id":"one-hand","file":"streetverse-one-hand-mission-choice-contract.mjs","deps":["accessibility"]},
  {"id":"bj","file":"bj-stubbs-character-continuity-contract.mjs","deps":["shell"]},
  {"id":"family","file":"streetverse-family-character-production-contract.mjs","deps":["bj"]},
  {"id":"character-routing","file":"streetverse-original-character-3d-routing-contract.mjs","deps":["family"]},
  {"id":"character-errors","file":"streetverse-character-loader-visible-error-contract.mjs","deps":["shell"]},
  {"id":"city","file":"streetverse-city-simulation-contract.mjs","deps":["shell"]},
  {"id":"missions","file":"greenville-campus-mission-progress-contract.mjs","deps":["city"]},
  {"id":"vehicles","file":"streetverse-vehicle-control-contract.mjs","deps":["controller-security"]},
  {"id":"world","file":"streetverse-world-consequence-engine-contract.mjs","deps":["city"]},
  {"id":"persistence","file":"passport-accessibility-persistence-contract.mjs","deps":["chain-boundary"]},
  {"id":"world-persistence","file":"time-machine-foundry-persistence-contract.mjs","deps":["world"]},
  {"id":"recovery","file":"living-world-recovery-contract.mjs","deps":["world"]},
  {"id":"self-healing","file":"streetverse-self-healing-contract.mjs","deps":["shell"]},
  {"id":"crash-recovery","file":"greenville-graphics-crash-recovery-contract.mjs","deps":["shell"]},
  {"id":"reel-recovery","file":"reel-incremental-crash-recovery-contract.mjs","deps":["shell"]},
  {"id":"performance","file":"performance-release-contract.mjs","deps":[]},
  {"id":"physics-contract","file":"streetverse-rapier-physics-contract.mjs","deps":["performance"]},
  {"id":"physics-lifecycle","file":"streetverse-rapier-lifecycle.test.mjs","deps":["physics-contract"]},
  {"id":"release-guardian","file":"vision-qa-release-gate-contract.mjs","deps":["performance"]},
  {"id":"release-monitor","file":"release-monitor-probe-contract.mjs","deps":[]},
  {"id":"android","file":"google-play-release-contract.mjs","deps":["shell"]},
  {"id":"inventory","file":"inventory-authority-contract.mjs","deps":["commerce"]},
  {"id":"stripe","file":"server-authoritative-stripe-contract.mjs","deps":["payout"]},
  {"id":"aniyah-studio","file":"aniyah-64-track-business-contract.mjs","deps":["commerce","payout"]},
  {"id":"aniyah-literacy","file":"aniyah-cross-border-literacy-contract.mjs","deps":["shell"]},
  {"id":"global-payment-routing","file":"global-africa-payment-gateway-contract.mjs","deps":["stripe","fraud"]},
  {"id":"aniyah-pay","file":"aniyah-pay-contract.mjs","deps":["global-payment-routing","aniyah-literacy"]},
  {"id":"aniyah-missions","file":"aniyah-combined-missions-contract.mjs","deps":["aniyah-studio","actions"]},
  {"id":"industrial-fabric","file":"quantum-industrial-fabric.test.mjs","deps":["chain-boundary","human-authority"]}
]
const ids = new Set()
for (const suite of suites) {
  if (ids.has(suite.id) || suite.deps.some(id => !ids.has(id))) throw new Error('Invalid regression dependency graph: '+suite.id)
  if (!existsSync(path.join(root,'tests',suite.file))) throw new Error('Missing required regression: '+suite.file)
  ids.add(suite.id)
}
const results = []
for (const suite of suites) {
  const started = Date.now()
  const blockedBy = suite.deps.filter(id => results.find(r=>r.id===id)?.status!=='passed')
  if (blockedBy.length) {
    results.push({id:suite.id,status:'blocked',blockedBy})
    continue
  }
  console.log('QUANTUM REGRESSION: '+suite.id)
  const run = spawnSync(process.execPath,[path.join(root,'tests',suite.file)],{
    cwd:root,stdio:'inherit',timeout:120000,
    env:{...process.env,BLOCKCHAIN_ENABLED:'false',BLOCKCHAIN_AUDIT_STATUS:'NOT_SUBMITTED'}
  })
  results.push({id:suite.id,status:run.status===0&&!run.error?'passed':'failed',exitCode:run.status,signal:run.signal,error:run.error?.message??null,durationMs:Date.now()-started})
}
const remediation = results.filter(r=>r.status!=='passed').map(r=>({suite:r.id,file:suites.find(s=>s.id===r.id).file,action:r.status==='blocked'?'repair failed prerequisites first':'inspect failing test and propose isolated patch; rerun before merge',blockedBy:r.blockedBy??[]}))
const report = {remediation,schema:'tryamm.quantum-regression.v1',commit:process.env.GITHUB_SHA??null,checkedAt:new Date().toISOString(),results,passed:results.filter(r=>r.status==='passed').length,total:suites.length}
writeFileSync(process.env.QUANTUM_REGRESSION_REPORT || path.join(root,'quantum-regression-report.json'),JSON.stringify(report,null,2)+'\n')
console.log(JSON.stringify(report,null,2))
if (report.passed!==report.total) process.exitCode=1
