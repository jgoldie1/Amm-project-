import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import {createHash,randomInt} from 'node:crypto'
import {mkdtemp,readdir,readFile,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {recoverPreview} from './quantum-repair-intelligence.mjs'
import {STREETVERSE_GLOBAL_CITIES as cities} from '../src/data/StreetVerseGlobalRegistry.ts'

const execute=promisify(execFile)
const script=fileURLToPath(new URL('./verify-world-expansion.mjs',import.meta.url))
const digest=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex')

// Real-valued state vector of one simulated qubit, initially |0>.
export function hadamard([a,b]){
 return [(a+b)*Math.SQRT1_2,(a-b)*Math.SQRT1_2]
}
export function measure(random=()=>randomInt(65536)/65536){
 const [a]=hadamard([1,0])
 return random()<Math.round(a*a*65536)/65536 ? 0 : 1
}
export function validate(rows){
 if(!Array.isArray(rows)||rows.length!==cities.length)throw Error('Incomplete registry')
 for(const [i,city] of cities.entries()){
  const r=rows[i]
  if(r?.id!==city.id||r.passed!==true||r.visits!==16||typeof r.sha256!=='string'||!/^[0-9a-f]{64}$/.test(r.sha256))
   throw Error('Failed district '+city.id)
 }
 return rows.length*16
}
// Read the diagnostic report even when the verifier exits nonzero. Never stage its output.
export async function regressionReport(runWorker=execute){
 const cwd=await mkdtemp(join(tmpdir(),'tryamm-regression-'))
 try{
  let processOk=true
  try{await runWorker(process.execPath,[script],{cwd,timeout:90000,maxBuffer:262144})}
  catch{processOk=false}
  try{
   const dir=join(cwd,'test-results')
   const batches=(await readdir(dir,{withFileTypes:true})).filter(e=>e.isDirectory()&&e.name.startsWith('registry-'))
   if(batches.length!==1)return {processOk,report:null}
   const report=JSON.parse(await readFile(join(dir,batches[0].name,'report.json'),'utf8'))
   return {processOk,report}
  }catch{return {processOk,report:null}}
 }finally{await rm(cwd,{recursive:true,force:true})}
}
export async function regression({onDiagnosis=()=>{}}={}){
 const result=await recoverPreview({collect:regressionReport,expectedIds:cities.map(c=>c.id)})
 onDiagnosis(result.diagnosis)
 if(!result.rows)throw new Error('Synthetic district regression blocked')
 validate(result.rows)
 return result.rows
}
// Single-user demo receipts. No network consensus, coins, or spendable rewards.
export function miner(run=regression){
 let busy=false,height=0,last=null,verified=null,lastDiagnosis=null,currentEvidence=false
 return {
  evidence:()=>!busy&&currentEvidence?verified:null,
  state:()=>({mode:'CPU simulation',busy,height,last,lastDiagnosis,currentEvidence:!busy&&currentEvidence,rewards:false}),
  async mine(){
   if(busy)throw Error('Busy')
   busy=true
   lastDiagnosis=null
   currentEvidence=false
   try{
    const rows=await run({onDiagnosis:diagnosis=>{lastDiagnosis=diagnosis}})
    const visits=validate(rows)
    const histogram=[0,0]
    for(let i=0;i<1024;i++)histogram[measure()]++
    const receipt={height:height+1,previous:last?.id??null,registry:digest(rows),cities:rows.length,visits,
     histogram:Object.freeze(histogram),finished:new Date().toISOString()}
    last=Object.freeze({...receipt,id:digest(receipt)})
    verified=Object.freeze(rows.map(r=>Object.freeze({...r})))
    height++
    currentEvidence=true
    return last
   }finally{busy=false}
  }
 }
}
