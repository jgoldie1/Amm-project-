// Narrow, deterministic repair rehearsal; only exact pinned source versions are executable.
// No external proposals, shell commands, network calls, source writes or deployment authority.
import {readFile,writeFile,mkdtemp,rm,stat,realpath,mkdir} from 'node:fs/promises'
import {resolve,dirname,join,sep} from 'node:path'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {tmpdir} from 'node:os'
import {createHash} from 'node:crypto'
import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import {healingRecipe,healingSources,healingChecks} from '../src/runtime/SelfHealingEvidence.ts'
const exec=promisify(execFile)
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..')
const hash=value=>createHash('sha256').update(value).digest('hex')
const recipe=healingRecipe
const original='/^jarvis[, ]+/'
const replacement='/^(?:jarvis|ultron)[, ]+/'
const sources=healingSources
const PROBE=`
import {resolveJarvisLocalCommand as nav} from './src/runtime/JarvisLocalCommands.ts'
import {resolveRepairCommand as repair,answerRepairCommand} from './src/runtime/JarvisRepairEvidence.ts'
const checks={
 'jarvis-navigation':nav('Jarvis, open StreetVerse')?.url==='/streetverse?safe=1',
 'ultron-navigation':nav('Ultron, open StreetVerse!')?.url==='/streetverse?safe=1',
 'ultron-aria':nav('Ultron, open holographic metahuman')?.name==='ARIA',
 'plain-navigation':nav('open world builder')?.url==='/streetverse/global-builder',
 'jarvis-repair':repair('Jarvis, repair status')==='repair status',
 'ultron-repair':repair('Ultron, repair status!')==='repair status',
 'ultron-repair-alias':repair('Ultron, which districts failed?')==='repair failures',
 'plain-repair':repair('show repair retries')==='repair retries',
 'no-unknown-navigation':nav('Ultron, open https://example.invalid')===undefined,
 'no-arbitrary-command':repair('Ultron, publish production')===undefined,
 'no-chained-command':repair('Ultron, repair status and deploy')===undefined,
 'no-release-authority':answerRepairCommand('repair release status').includes('No repair snapshot'),
}
console.log(JSON.stringify(checks))
`
const checkNames=healingChecks
const expectedFailures=changed=>new Set(changed.flatMap(x=>x.check==='ultron-navigation'?['ultron-navigation','ultron-aria']:['ultron-repair','ultron-repair-alias']))
const baseReport=(status,sourceEvidence=[])=>({schema:'tryamm.self-healing.v1',recipe,scope:'two-pinned-command-modules',capturedAt:new Date().toISOString(),status,sourceEvidence,baseline:null,candidate:null,patch:null,rollback:null,sourceWriteAuthority:false,publishAuthority:false,spendAuthority:false,productionCertified:false})
async function readPinned(base){
 const canonical=await realpath(base)
 const files=[]
 for(const spec of sources){
  const path=resolve(canonical,spec.path), actual=await realpath(path)
  if(!actual.startsWith(canonical+sep)||actual!==path)throw Error('Unsafe source location')
  const info=await stat(actual)
  if(!info.isFile()||info.size>64*1024)throw Error('Unsafe source size')
  const bytes=await readFile(actual)
  const digest=hash(bytes)
  if(digest!==spec.before&&digest!==spec.after)throw Error('Unrecognized source revision')
  const text=bytes.toString('utf8'),changed=digest===spec.before
  if(changed&&text.split(original).length!==2)throw Error('Ambiguous repair')
  const candidate=changed?text.replace(original,replacement):text
  if(hash(candidate)!==spec.after)throw Error('Candidate does not match recipe')
  files.push({...spec,text,candidate,digest,changed})
 }
 return files
}
const evidence=files=>files.map(f=>({path:f.path,beforeSha256:f.digest,candidateSha256:f.after,requiresChange:f.changed}))
export async function inspectSelfHealing(base=root){
 try{
  const files=await readPinned(base)
  return baseReport(files.some(f=>f.changed)?'REPAIR_AVAILABLE':'RECIPE_ALREADY_APPLIED',evidence(files))
 }catch{return baseReport('BLOCKED_UNRECOGNIZED_SOURCE')}
}
async function runProbe(directory,files,useCandidate){
 for(const file of files){
  const dst=join(directory,file.path)
  await mkdir(dirname(dst),{recursive:true})
  await writeFile(dst,useCandidate?file.candidate:file.text)
 }
 await writeFile(join(directory,'probe.mjs'),PROBE)
 // Only the two digest-pinned source files and fixed probe are executed. Node's
 // permission flags restrict file access; this is not a general untrusted-code sandbox.
 const {stdout}=await exec(process.execPath,['--permission','--allow-fs-read='+directory,join(directory,'probe.mjs')],{
  cwd:directory,env:{HOME:directory,NODE_NO_WARNINGS:'1'},timeout:10000,maxBuffer:32768
 })
 const raw=JSON.parse(stdout)
 if(!raw||Object.keys(raw).length!==checkNames.length||checkNames.some(k=>typeof raw[k]!=='boolean'))throw Error('Invalid regression result')
 return checkNames.map(check=>({check,passed:raw[check]}))
}
function diff(file,reverse=false){
 const before=(reverse?file.candidate:file.text).split('\n'),after=(reverse?file.text:file.candidate).split('\n')
 const i=before.findIndex((line,index)=>line!==after[index])
 if(i<0||before.length!==after.length||before.filter((line,index)=>line!==after[index]).length!==1)throw Error('Unexpected patch shape')
 const start=Math.max(0,i-2),end=Math.min(before.length-1,i+3)
 const lines=['diff --git a/'+file.path+' b/'+file.path,'--- a/'+file.path,'+++ b/'+file.path,'@@ -'+(start+1)+','+(end-start)+' +'+(start+1)+','+(end-start)+' @@']
 for(let n=start;n<end;n++)if(n===i){lines.push('-'+before[n],'+'+after[n])}else lines.push(' '+before[n])
 return lines.join('\n')+'\n'
}
export async function rehearseSelfHealing(base=root){
 let files
 try{files=await readPinned(base)}catch{return baseReport('BLOCKED_UNRECOGNIZED_SOURCE')}
 const changed=files.filter(f=>f.changed),report=baseReport('BLOCKED_REGRESSION',evidence(files))
 const before=await mkdtemp(join(tmpdir(),'tryamm-repair-before-'))
 let after
 try{
  after=await mkdtemp(join(tmpdir(),'tryamm-repair-after-'))
  report.baseline=await runProbe(before,files,false)
  const failures=expectedFailures(changed)
  if(report.baseline.some(c=>c.passed===failures.has(c.check)))return report
  report.candidate=await runProbe(after,files,true)
  if(report.candidate.some(c=>!c.passed))return report
  // Recheck working source to invalidate a proposal if another editor changed it mid-rehearsal.
  let current
  try{current=await readPinned(base)}catch{return baseReport('BLOCKED_SOURCE_CHANGED')}
  if(current.some((f,i)=>f.digest!==files[i].digest))return baseReport('BLOCKED_SOURCE_CHANGED',evidence(current))
  report.status=changed.length?'VERIFIED_PROPOSAL':'VERIFIED_ALREADY_FIXED'
  if(changed.length){
   report.patch=changed.map(f=>diff(f)).join('')
   report.rollback=changed.map(f=>diff(f,true)).join('')
  }
  return report
 }catch{return report}
 finally{await rm(before,{recursive:true,force:true});if(after)await rm(after,{recursive:true,force:true})}
}
export async function exportSelfHealing(output,base=root){
 const report=await rehearseSelfHealing(base)
 if(output){
  const target=resolve(output)
  // Never write into the source tree from the repair lab, even through an alias.
  const sourceRoot=await realpath(base)
  if(target===sourceRoot||target.startsWith(sourceRoot+sep))throw Error('Choose an external repair-evidence directory')
  const actual=await realpath(target)
  if(!(await stat(actual)).isDirectory())throw Error('Choose an existing evidence directory')
  if(actual===sourceRoot||actual.startsWith(sourceRoot+sep))throw Error('Choose an external repair-evidence directory')
  // Exclusive writes avoid overwriting prior evidence or following pre-existing symlinks.
  await writeFile(join(actual,'TRYAMM-Self-Healing-Report.json'),JSON.stringify(report,null,2)+'\n',{flag:'wx'})
  if(report.patch){await writeFile(join(actual,'TRYAMM-Proposed.patch'),report.patch,{flag:'wx'});await writeFile(join(actual,'TRYAMM-Rollback.patch'),report.rollback,{flag:'wx'})}
 }
 return report
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 try{
  const report=await exportSelfHealing(process.argv[2])
  console.log(JSON.stringify({status:report.status,baselinePassed:report.baseline?.filter(c=>c.passed).length??0,candidatePassed:report.candidate?.filter(c=>c.passed).length??0,checks:checkNames.length,sourceWriteAuthority:false,publishAuthority:false}))
  if(!report.status.startsWith('VERIFIED_'))process.exitCode=1
 }catch{console.error('Self-healing export blocked. No source edits or release authority.');process.exitCode=1}
}
