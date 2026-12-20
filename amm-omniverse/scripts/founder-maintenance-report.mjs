// Reuse the existing GitHub Actions artifact and local cast audit. No API calls, cloud builds, or release claims.
import {mkdir,writeFile} from 'node:fs/promises'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {createRepairSnapshot} from '../src/runtime/JarvisRepairEvidence.ts'
import {createFounderSnapshot,MAX_FOUNDER_BYTES} from '../src/runtime/FounderGuardians.ts'
import {deriveMaintenance} from '../src/runtime/QuantumAutonomousMaintenance.ts'
import {auditOriginalCast,localObservations} from './founder-guardian-audit.mjs'
import {rehearseSelfHealing} from './quantum-self-healing.mjs'
import {localReleaseReport} from './founder-release-factory.mjs'
export async function exportMaintenance(directory,{revision=null, now=new Date().toISOString(),audit=auditOriginalCast,observations=localObservations}={}){
 if(typeof directory!=='string'||!directory||revision!==null&&!/^[a-f0-9]{40}$/.test(revision))throw Error('Invalid maintenance export parameters')
 const supplied=await observations()
 // The workflow's checkout revision is known, but full CI, production, spending and physical acceptance are not.
 // Do not carry claims for a different revision into the new workflow's observation.
 const matching=!revision||supplied?.candidateSha===revision
 const obs=revision?{...(matching?supplied:{}),candidateSha:revision}:supplied
 const founder=createFounderSnapshot(createRepairSnapshot({busy:false,currentEvidence:false},now),await audit(),obs)
 const report=deriveMaintenance(founder,undefined,Date.parse(now))
 const healing=await rehearseSelfHealing()
 const release=await localReleaseReport(revision)
 const data=JSON.stringify(founder,null,2)
 if(Buffer.byteLength(data)>MAX_FOUNDER_BYTES)throw Error('Snapshot too large')
 const target=resolve(directory)
 await mkdir(target,{recursive:true})
 await Promise.all([writeFile(join(target,'TRYAMM-Founder-Evidence.json'),data+'\n'),writeFile(join(target,'TRYAMM-Maintenance-Report.json'),JSON.stringify(report,null,2)+'\n'),writeFile(join(target,'TRYAMM-Self-Healing-Report.json'),JSON.stringify(healing,null,2)+'\n'),writeFile(join(target,'TRYAMM-Release-Factory-Report.json'),JSON.stringify(release,null,2)+'\n')])
 return report
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 try{
  const report=await exportMaintenance(process.argv[2]??'acceptance-evidence',{revision:process.env.GITHUB_SHA||null})
  console.log('Maintenance triage:',report.tasks.length,'tasks; release',report.releaseStatus)
 }catch{console.error('Maintenance report unavailable; release remains held.');process.exitCode=1}
}
