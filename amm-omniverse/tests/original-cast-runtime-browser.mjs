import assert from 'node:assert/strict'
import {mkdir,writeFile} from 'node:fs/promises'
import {dirname,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {createServer} from 'vite'
import {chromium} from 'playwright'
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..')
const srv=await createServer({root,configFile:false,logLevel:'error',server:{host:'127.0.0.1',port:0,strictPort:false},optimizeDeps:{include:['three','three/examples/jsm/loaders/GLTFLoader.js']}})
await srv.listen()
const url='http://127.0.0.1:'+srv.httpServer.address().port
let browser
const report={schema:'tryamm.cast-browser-acceptance.v1',revision:process.env.GITHUB_SHA??process.env.TRYAMM_LOCAL_TEST_REVISION??null,runOrigin:process.env.GITHUB_ACTIONS==='true'?'github-actions':'local-staged-file-test',status:'BLOCKED',capturedAt:new Date().toISOString(),scope:'headless-mobile-viewport-cast-fixture',physicalDevice:false,productionCertified:false,publishAuthority:false,models:[],tamperedAssetRejected:false}
try{
 browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_EXECUTABLE_PATH?{executablePath:process.env.CHROMIUM_EXECUTABLE_PATH}:{}),args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1})
 const external=[]
 await page.route('**/*',route=>{
  if(!route.request().url().startsWith(url+'/')){external.push(route.request().url());return route.abort()}
  return route.continue()
 })
 await page.goto(url+'/tests/fixtures/original-cast-acceptance.html')
 await page.waitForFunction(()=>typeof window.runCastAcceptance==='function',null,{timeout:30000})
 for(const id of ['bj-stubbs','jacobie-stubbs','lateasia-monroe']){
  const r=await page.evaluate(id=>window.runCastAcceptance(id),id)
  report.models.push(r)
  assert.equal(r.loaded,true,JSON.stringify(r))
  assert.equal(r.originalManifestMatched,true,JSON.stringify(r))
  assert.ok(r.meshes>0&&r.bones>0&&r.texturedMeshes>0&&r.foregroundPixels>100&&r.poseChanged,JSON.stringify(r))
  if(id==='jacobie-stubbs')assert.equal(r.clipCount,12)
  if(id==='lateasia-monroe')assert.equal(r.clipCount,7)
  console.log(id,r.bones+' bones',r.texturedMeshes+' textured meshes',r.foregroundPixels+' visible pixels',r.poseChanged?'animated':'static')
 }
 const bad='**/tryamm-assets/meshy/characters/LaTeasia_Monroe_Textured_Seven_Motion_Recovery.glb'
 await page.route(bad,r=>r.fulfill({status:200,contentType:'model/gltf-binary',body:Buffer.alloc(64)}))
 const tampered=await page.evaluate(()=>window.runCastAcceptance('lateasia-monroe'))
 assert.equal(tampered.loaded,false);assert.match(tampered.error,/integrity mismatch/)
 report.tamperedAssetRejected=true
 assert.deepEqual(external,[],'No external asset fallback or network calls')
 report.status='PASS'
 console.log('Original cast browser fixture PASS; physical iPhone and full game still pending.')
}finally{
 await browser?.close();await srv.close()
 const out=resolve(root,'acceptance-evidence');await mkdir(out,{recursive:true})
 await writeFile(resolve(out,'TRYAMM-Original-Cast-Browser.json'),JSON.stringify(report,null,2)+'\n')
}
