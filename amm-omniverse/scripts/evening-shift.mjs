import {chromium,devices} from '@playwright/test'
import {createServer} from 'vite'
import {readFile,appendFile,mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const limit=Date.parse('2026-12-19T02:57:00Z')
const dir='shift-evidence'
await mkdir(dir,{recursive:true})
const registry=JSON.parse(await readFile('public/generated-assets/global-builder/verified.json'))
assert(registry.length>=32&&registry.every(r=>r.passed&&r.visits===16&&/^[a-z0-9-]+$/.test(r.id)))
const names=['bj-stubbs','jacobie-stubbs','lateasia-monroe']
const tasks=names.flatMap(actor=>registry.map(({id})=>({actor,id})))
const server=await createServer({server:{host:'127.0.0.1',port:4189,strictPort:true},logLevel:'error'})
await server.listen()
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
let failed=0,passed=0,recovered=0
async function visit({id,actor},attempt){
 const context=await browser.newContext({...devices['Pixel 7'],serviceWorkers:'block'})
 try{
  const page=await context.newPage()
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message.slice(0,150)))
  page.setDefaultTimeout(15000)
  await page.goto('http://127.0.0.1:4189/streetverse-global-builder.html')
  const at=s=>page.locator('#'+s)
  await at('city').selectOption(id)
  await at('load').click()
  await at('walk').waitFor()
  await page.waitForFunction(()=>document.querySelector('#status').textContent.includes('loaded'))
  await at('cast').selectOption(actor)
  await page.waitForFunction(()=>document.querySelector('#cast-info').textContent.includes('rig preview'))
  assert.equal(await at('cast').inputValue(),actor)
  await at('guide').click()
  await page.waitForFunction(()=>document.querySelector('#guide').textContent.startsWith('Talk to'),null,{timeout:30000})
  await at('enter').click()
  await at('inside').locator('canvas').waitFor()
  await at('look').click()
  if(id==='chicago')await page.screenshot({path:dir+'/'+actor+'-shop.png'})
  await at('leave').click()
  await at('guide').click()
  await page.waitForFunction(()=>document.querySelector('#route').textContent.includes('1/16 visits'))
  await page.reload()
  await at('city').selectOption(id)
  await at('load').click()
  await page.waitForFunction(()=>document.querySelector('#route').textContent.includes('1/16 visits'))
  assert.deepEqual(errors,[])
 }catch(e){
  await context.pages()[0]?.screenshot({path:dir+'/'+id+'-'+actor+'-'+attempt+'.png',timeout:3000}).catch(()=>{})
  throw e
 }finally{await context.close()}
}
try{
 for(const task of tasks){
  if(Date.now()>limit-75000)break
  let ok=false
  for(let attempt=1;attempt<=2;attempt++){
   try{await visit(task,attempt);ok=true}catch(e){
    await appendFile(dir+'/errors.jsonl',JSON.stringify({...task,attempt,error:e.message.slice(0,450)})+'\n')
   }
   if(ok&&attempt===2)recovered++
   if(ok||Date.now()>limit-75000)break
  }
  if(ok)passed++;else failed++
  console.log(task.id,task.actor,ok?'passed':'failed')
  await appendFile(dir+'/visits.jsonl',JSON.stringify({...task,ok})+'\n')
  await writeFile(dir+'/summary.json',JSON.stringify({sha:process.env.GITHUB_SHA,passed,failed,recovered,remaining:tasks.length-passed-failed,productionCertified:false}))
  if(failed>=3)break
 }
}finally{await browser.close();await server.close()}
if(failed||passed!==tasks.length)process.exitCode=1
