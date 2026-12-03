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
  { id:'mobility', file:'mobility-blockchain-contract.mjs', deps:['chain-boundary','actions'] }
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
const report = {schema:'tryamm.quantum-regression.v1',commit:process.env.GITHUB_SHA??null,checkedAt:new Date().toISOString(),results,passed:results.filter(r=>r.status==='passed').length,total:suites.length}
writeFileSync(process.env.QUANTUM_REGRESSION_REPORT || path.join(root,'quantum-regression-report.json'),JSON.stringify(report,null,2)+'\n')
console.log(JSON.stringify(report,null,2))
if (report.passed!==report.total) process.exitCode=1
