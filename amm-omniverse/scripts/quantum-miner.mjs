import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import {createHash,randomInt} from 'node:crypto'
import {mkdtemp,readdir,readFile,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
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
export async function regression(){
 const cwd=await mkdtemp(join(tmpdir(),'tryamm-regression-'))
 try{
  await execute(process.execPath,[script],{cwd,timeout:90000,maxBuffer:262144})
  const dir=join(cwd,'test-results')
  const [batch]=await readdir(dir)
  const {rows}=JSON.parse(await readFile(join(dir,batch,'report.json'),'utf8'))
  validate(rows)
  return rows
 }finally{await rm(cwd,{recursive:true,force:true})}
}
// Single-user demo receipts. No network consensus, coins, or spendable rewards.
export function miner(run=regression){
 let busy=false,height=0,last=null,verified=null
 return {
  evidence:()=>verified,
  state:()=>({mode:'CPU simulation',busy,height,last,rewards:false}),
  async mine(){
   if(busy)throw Error('Busy')
   busy=true
   try{
    const rows=await run()
    const visits=validate(rows)
    const histogram=[0,0]
    for(let i=0;i<1024;i++)histogram[measure()]++
    const receipt={height:height+1,previous:last?.id??null,registry:digest(rows),cities:rows.length,visits,
     histogram:Object.freeze(histogram),finished:new Date().toISOString()}
    last=Object.freeze({...receipt,id:digest(receipt)})
    verified=Object.freeze(rows.map(r=>Object.freeze({...r})))
    height++
    return last
   }finally{busy=false}
  }
 }
}
