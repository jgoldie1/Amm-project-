import fs from 'node:fs'
import path from 'node:path'
import {spawnSync} from 'node:child_process'
import {createHash} from 'node:crypto'
const out=path.resolve('../release-evidence/streetverse-independent')
fs.mkdirSync(out,{recursive:true})
const steps=[
 ['asset-forger',process.execPath,['scripts/tryamm-native-asset-foundry.mjs',path.join(out,'assets')]],
 ['world-builder-contract',process.execPath,['tests/world-foundry-production-finish-contract.mjs']],
 ['living-world-contract',process.execPath,['tests/living-world-recovery-contract.mjs']],
 ['repair-policy-contract',process.execPath,['tests/hologpt-autonomous-repair-contract.mjs']],
 ['typecheck','npm',['run','typecheck']],
 ['regression','npm',['run','smoke']],
]
const receipt={revision:process.env.GITHUB_SHA||null,steps:[],mode:'isolated-candidate',productionAuthorized:false,paidProviderAuthorized:false}
for(const [name,command,args] of steps){
 console.log('[BUILD START] '+name+' '+new Date().toISOString())
 const r=spawnSync(command,args,{encoding:'utf8',timeout:600000,maxBuffer:20*1024*1024})
 const log=(r.stdout||'')+'\n'+(r.stderr||'')+'\n'+(r.error?.message||'')
 fs.writeFileSync(path.join(out,name+'.log'),log)
 receipt.steps.push({name,exitCode:r.status,passed:r.status===0&&!r.error,logSha256:createHash('sha256').update(log).digest('hex')})
 console.log('[BUILD '+(r.status===0&&!r.error?'PASS':'FAIL')+'] '+name)
 fs.writeFileSync(path.join(out,'receipt.json'),JSON.stringify({...receipt,passed:false,inProgress:true},null,2))
 if(r.status!==0||r.error)break
}
receipt.passed=receipt.steps.length===steps.length&&receipt.steps.every(s=>s.passed)
fs.writeFileSync(path.join(out,'receipt.json'),JSON.stringify(receipt,null,2))
console.log(JSON.stringify(receipt,null,2))
if(!receipt.passed)process.exitCode=1
