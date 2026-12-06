import {mkdtempSync,mkdirSync,readFileSync,writeFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {spawnSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
const root=fileURLToPath(new URL('../',import.meta.url))
const target='api/_lib/quantum-antibody.js',suite='tests/quantum-antibody.test.mjs'
const mutations=[
 {id:'accept-infrastructure-failure',from:"before.failureKind!=='assertion'||",to:''},
 {id:'accept-reused-run',from:'before.runId===after.runId||',to:''},
 {id:'ignore-review-evidence',from:'review.afterEvidenceDigest!==after.evidenceDigest||',to:''},
 {id:'ignore-tenant-scope',from:'e.tenantId!==candidate.tenantId||',to:''}
]
const source=readFileSync(join(root,target),'utf8'),test=readFileSync(join(root,suite),'utf8')
const work=mkdtempSync(join(tmpdir(),'tryamm-mutation-'))
const run=code=>{
 writeFileSync(join(work,target),code)
 const r=spawnSync(process.execPath,['--test','--test-reporter=tap',suite],{cwd:work,encoding:'utf8',timeout:30000,maxBuffer:1048576,env:{PATH:process.env.PATH??'',HOME:work}})
 if(r.error||r.signal||![0,1].includes(r.status))return 'inconclusive'
 if(r.status===0&&/# pass 4\b/.test(r.stdout)&&/# fail 0\b/.test(r.stdout))return 'passed'
 if(r.status===1&&/failureType: 'testCodeFailure'/.test(r.stdout)&&/code: 'ERR_ASSERTION'/.test(r.stdout)&&/# tests 4\b/.test(r.stdout))return 'detected'
 return 'inconclusive'
}
try{
 mkdirSync(join(work,'api/_lib'),{recursive:true});mkdirSync(join(work,'tests'),{recursive:true})
 writeFileSync(join(work,'package.json'),'{"type":"module"}')
 writeFileSync(join(work,suite),test)
 if(run(source)!=='passed')throw Error('Unmodified baseline did not pass')
 const results=mutations.map(m=>{
  if(source.split(m.from).length!==2)return {id:m.id,status:'inconclusive'}
  const result=run(source.replace(m.from,m.to))
  return {id:m.id,status:result==='passed'?'survived':result}
 })
 const detected=results.filter(r=>r.status==='detected').length
 console.log(JSON.stringify({baseline:'passed',results,detected,total:results.length,mutationScore:detected/results.length,productionMutations:0},null,2))
 if(detected!==results.length)process.exitCode=1
}finally{rmSync(work,{recursive:true,force:true})}
