import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile,writeFile,mkdir,mkdtemp,rm,symlink} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join,dirname} from 'node:path'
import {fileURLToPath} from 'node:url'
import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import {inspectSelfHealing,rehearseSelfHealing,exportSelfHealing} from '../scripts/quantum-self-healing.mjs'
import {healingSources,healingChecks,parseHealingEvidence,resolveHealingCommand,answerHealingCommand,healingCommands} from '../src/runtime/SelfHealingEvidence.ts'
import {resolveJarvisLocalCommand} from '../src/runtime/JarvisLocalCommands.ts'
import {resolveRepairCommand} from '../src/runtime/JarvisRepairEvidence.ts'
import {server} from '../scripts/quantum-server.mjs'
const exec=promisify(execFile),root=fileURLToPath(new URL('..',import.meta.url))
async function fixture(t,legacy=true){
 const dir=await mkdtemp(join(tmpdir(),'repair-fixture-'))
 t.after(()=>rm(dir,{recursive:true,force:true}))
 for(const s of healingSources){
  const fixed=await readFile(join(root,s.path),'utf8')
  const path=join(dir,s.path)
  await mkdir(dirname(path),{recursive:true})
  await writeFile(path,legacy?fixed.replace('/^(?:jarvis|ultron)[, ]+/','/^jarvis[, ]+/'):fixed)
 }
 return dir
}
test('legacy source detection is read-only and does not claim completed tests',async t=>{
 const dir=await fixture(t)
 const result=await inspectSelfHealing(dir)
 assert.equal(result.status,'REPAIR_AVAILABLE')
 assert.equal(result.baseline,null);assert.equal(result.candidate,null)
 assert.ok(result.sourceEvidence.every(x=>x.requiresChange))
 assert.equal(result.sourceWriteAuthority,false)
})
test('fixed repair detects the actual four baseline failures and clears all 12 in isolation',async t=>{
 const dir=await fixture(t)
 const before=await Promise.all(healingSources.map(x=>readFile(join(dir,x.path),'utf8')))
 const r=await rehearseSelfHealing(dir)
 assert.equal(r.status,'VERIFIED_PROPOSAL')
 assert.equal(r.baseline.filter(x=>x.passed).length,8)
 assert.equal(r.candidate.filter(x=>x.passed).length,12)
 assert.ok(r.patch);assert.ok(r.rollback)
 assert.deepEqual(await Promise.all(healingSources.map(x=>readFile(join(dir,x.path),'utf8'))),before)
 assert.equal(r.publishAuthority,false);assert.equal(r.spendAuthority,false);assert.equal(r.sourceWriteAuthority,false)
 const imported=parseHealingEvidence(JSON.stringify(r))
 assert.equal(imported.rollbackReported,true);assert.equal(imported.patch,undefined)
 assert.equal(imported.baselinePassed,8);assert.equal(imported.candidatePassed,12)
})
test('forward and reverse patch apply exactly in disposable fixture',async t=>{
 const dir=await fixture(t)
 const r=await rehearseSelfHealing(dir),patch=join(dir,'forward.patch'),rollback=join(dir,'rollback.patch')
 await writeFile(patch,r.patch);await writeFile(rollback,r.rollback)
 await exec('git',['apply','--check',patch],{cwd:dir})
 await exec('git',['apply',patch],{cwd:dir})
 assert.equal((await inspectSelfHealing(dir)).status,'RECIPE_ALREADY_APPLIED')
 await exec('git',['apply','--check',rollback],{cwd:dir})
 await exec('git',['apply',rollback],{cwd:dir})
 assert.equal((await inspectSelfHealing(dir)).status,'REPAIR_AVAILABLE')
})
test('unexpected source drift blocks all proposals and execution',async t=>{
 const dir=await fixture(t)
 const path=join(dir,healingSources[0].path)
 await writeFile(path,(await readFile(path,'utf8'))+'\n// unrecognized source\n')
 const r=await rehearseSelfHealing(dir)
 assert.equal(r.status,'BLOCKED_UNRECOGNIZED_SOURCE')
 assert.equal(r.patch,null);assert.equal(r.baseline,null)
})
test('symlinked source is not executed even if contents match',async t=>{
 const dir=await fixture(t,false),path=join(dir,healingSources[0].path)
 await rm(path);await symlink(join(root,healingSources[0].path),path)
 assert.equal((await rehearseSelfHealing(dir)).status,'BLOCKED_UNRECOGNIZED_SOURCE')
})
test('already fixed revision verifies without redundant patch or rollback',async()=>{
 const r=await rehearseSelfHealing()
 assert.equal(r.status,'VERIFIED_ALREADY_FIXED')
 assert.equal(r.baseline.filter(x=>x.passed).length,12);assert.equal(r.candidate.filter(x=>x.passed).length,12)
 assert.equal(r.patch,null);assert.equal(r.rollback,null)
 assert.equal(parseHealingEvidence(JSON.stringify(r)).rollbackReported,false)
})
test('mixed exact revisions propose only the old module',async t=>{
 const dir=await fixture(t)
 await writeFile(join(dir,healingSources[0].path),await readFile(join(root,healingSources[0].path)))
 const r=await rehearseSelfHealing(dir)
 assert.equal(r.status,'VERIFIED_PROPOSAL')
 assert.equal(r.baseline.filter(x=>x.passed).length,10)
 assert.equal(r.sourceEvidence.filter(x=>x.requiresChange).length,1)
 assert.ok(!r.patch.includes('JarvisLocalCommands.ts'))
})
test('export requires external existing directory and refuses overwrites',async t=>{
 const dir=await fixture(t),out=await mkdtemp(join(tmpdir(),'repair-output-'))
 t.after(()=>rm(out,{recursive:true,force:true}))
 await assert.rejects(exportSelfHealing(dir,dir),/external/)
 const r=await exportSelfHealing(out,dir)
 assert.equal(r.status,'VERIFIED_PROPOSAL')
 assert.equal(await readFile(join(out,'TRYAMM-Proposed.patch'),'utf8'),r.patch)
 assert.equal(await readFile(join(out,'TRYAMM-Rollback.patch'),'utf8'),r.rollback)
 await assert.rejects(exportSelfHealing(out,dir),/EEXIST/)
})
test('new command prefixes do not grant arbitrary destinations or repair actions',()=>{
 for(const c of ['Jarvis, open StreetVerse','Ultron, open StreetVerse'])assert.equal(resolveJarvisLocalCommand(c)?.url,'/streetverse?safe=1')
 for(const c of ['Jarvis, repair status','Ultron, repair status'])assert.equal(resolveRepairCommand(c),'repair status')
 assert.equal(resolveRepairCommand('Ultron, deploy now'),undefined)
 assert.equal(resolveJarvisLocalCommand('Ultron, open https://example.invalid'),undefined)
})
test('three repair commands are read-only and recognize both prefixes',()=>{
 for(const c of healingCommands){assert.equal(resolveHealingCommand('Ultron, '+c+'!'),c);assert.equal(resolveHealingCommand('Jarvis, '+c),c);assert.match(answerHealingCommand(c),/No local self-healing report/)}
 assert.equal(resolveHealingCommand('Ultron, execute repair'),undefined)
})
test('import projection rejects escalation, fabricated missing checks and unexpected digest',async()=>{
 const r=await rehearseSelfHealing()
 for(const malformed of [{...r,publishAuthority:true},{...r,sourceWriteAuthority:true},{...r,spendAuthority:true},{...r,productionCertified:true},{...r,candidate:r.candidate.slice(1)},{...r,candidate:r.candidate.map((c,i)=>i===0?{...c,passed:false}:c)},{...r,sourceEvidence:r.sourceEvidence.map(c=>({...c,beforeSha256:'a'.repeat(64)}))},{...r,patch:'arbitrary patch',rollback:'arbitrary rollback'}])
  assert.throws(()=>parseHealingEvidence(JSON.stringify(malformed)))
 const projected=parseHealingEvidence(JSON.stringify({...r,secret:'ignored'}))
 assert.equal(projected.secret,undefined)
 assert.match(answerHealingCommand('self healing status',projected),/12\/12 candidate checks reported passing/)
})
test('existing loopback dashboard rehearses only on explicit local request, caches verified exact pinned source',async t=>{
 let mines=0
 const svc=server({state:()=>({busy:false,currentEvidence:false}),mine:async()=>{mines++}})
 await new Promise(resolve=>svc.listen(0,'127.0.0.1',resolve))
 t.after(()=>new Promise(resolve=>svc.close(resolve)))
 const url='http://127.0.0.1:'+svc.address().port
 assert.match(await (await fetch(url)).text(),/Quantum Self-Healing Engineering/)
 const inspection=await (await fetch(url+'/self-healing.json')).json()
 assert.equal(inspection.status,'RECIPE_ALREADY_APPLIED');assert.equal(inspection.candidate,null)
 const forbidden=await fetch(url+'/self-healing.json',{method:'POST'});assert.equal(forbidden.status,403)
 const cross=await fetch(url+'/self-healing.json',{method:'POST',headers:{'X-TRYAMM':'local',Origin:'https://example.invalid'}});assert.equal(cross.status,403)
 const options={method:'POST',headers:{'X-TRYAMM':'local'}}
 const response=await fetch(url+'/self-healing.json',options);assert.equal(response.status,200)
 const first=await response.json();assert.equal(first.status,'VERIFIED_ALREADY_FIXED');assert.equal(first.candidate.length,healingChecks.length)
 const second=await (await fetch(url+'/self-healing.json',options)).json()
 assert.deepEqual(second,first)
 assert.deepEqual(await (await fetch(url+'/self-healing.json')).json(),first)
 assert.equal(mines,0)
})
