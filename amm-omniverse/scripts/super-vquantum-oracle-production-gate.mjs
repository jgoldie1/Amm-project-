import {spawnSync} from 'node:child_process'
import {mkdirSync,writeFileSync} from 'node:fs'
import {performance} from 'node:perf_hooks'
import {fileURLToPath} from 'node:url'
import path from 'node:path'

// Existing contracts, not additional live crawls or provider activation.
const lanes=[
 ['crawler-and-oracle','tests/quantum-crawler-contract.mjs'],
 ['provider-authority','tests/oracle-provider-catalog-contract.mjs'],
 ['weather-oracle','tests/nws-oracle-bridge-contract.mjs'],
 ['holographic-internet','tests/streetverse-visible-convergence-contract.mjs'],
 ['speed-policy','tests/hologpt-quantum-speed-contract.mjs'],
 ['asset-forge','tests/streetverse-forge-tooling-contract.mjs'],
 ['physics-lifecycle','tests/streetverse-rapier-physics-contract.mjs'],
 ['performance-contract','tests/performance-release-contract.mjs'],
 ['visual-quality-authority','tests/vision-qa-release-gate-contract.mjs']
]
const cwd=fileURLToPath(new URL('../',import.meta.url))
const git=spawnSync('git',['rev-parse','HEAD'],{cwd,encoding:'utf8',timeout:5000})
const sha=String(git.stdout||'').trim()
if(git.status!==0||!/^[a-f0-9]{40}$/.test(sha))throw Error('Exact checkout identity required')
const results=[]
for(const [lane,file] of lanes){
 const started=performance.now()
 const r=spawnSync(process.execPath,[file],{cwd,encoding:'utf8',timeout:120000,maxBuffer:2*1024*1024})
 const passed=r.status===0&&!r.error&&!r.signal
 results.push({lane,file,passed,exitCode:r.status,signal:r.signal||null,durationMs:Math.round(performance.now()-started)})
 console.log((passed?'PASS ':'FAIL ')+lane)
 if(!passed)console.error(String(r.stderr||r.error?.message||'Contract failed').slice(-4000))
}
const report={schema:'tryamm.super-vquantum.oracle-production-gate.v1',sha,createdAt:new Date().toISOString(),passed:results.every(r=>r.passed),results,scope:'Existing source contracts and isolated behavioral fixtures; timings are test duration, not world construction or production performance.',providerActivation:false,publicationAuthorized:false,productionBrowserCertified:false}
const directory=path.join(cwd,'test-results')
mkdirSync(directory,{recursive:true})
writeFileSync(path.join(directory,'super-vquantum-oracle-production-gate.json'),JSON.stringify(report,null,2)+'\n')
console.log(JSON.stringify({sha,passed:results.filter(r=>r.passed).length,total:results.length}))
if(!report.passed)process.exitCode=1
