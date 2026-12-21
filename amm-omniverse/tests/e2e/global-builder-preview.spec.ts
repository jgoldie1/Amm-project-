import {test,expect} from '@playwright/test'
// Provider fixtures must not be bypassed by a previously installed service worker.
// Offline/service-worker behavior has its own regression suite.
test.use({serviceWorkers:'block'})
test('loads generated districts, moves, inspects and switches cities',async({page})=>{
 await page.goto('/streetverse-global-builder.html')
 await expect(page.getByRole('heading',{name:'StreetVerse Global Builder'})).toBeVisible()
 await page.getByRole('button',{name:'Load district'}).click()
 await expect(page.getByRole('status')).toContainText('Chicago loaded',{timeout:20000})
 await expect(page.locator('#viewport canvas')).toBeVisible()
 await expect(page.locator('#inspect')).toContainText('19 meshes')
 await page.getByRole('button',{name:'Walk forward'}).click()
 await expect(page.locator('#inspect')).toContainText('z=-2.0')
 await page.getByRole('button',{name:'Turn right'}).click()
 await page.getByRole('button',{name:'Walk forward'}).click()
 await expect(page.locator('#inspect')).toContainText('x=1.4')
 await page.getByRole('button',{name:'Inspect overhead'}).click()
 await expect(page.locator('#inspect')).toContainText('Overhead')
 await page.getByRole('button',{name:'Return to spawn'}).click()
 await expect(page.locator('#inspect')).toContainText('x=0.0 z=0.0')
 for(const [id,name] of [['tampa','Tampa'],['detroit','Detroit']]){
  await page.getByLabel('City',{exact:true}).selectOption(id)
  await page.getByRole('button',{name:'Load district'}).click()
  await expect(page.getByRole('status')).toContainText(name+' loaded')
 }
 await page.screenshot({path:'test-results/global-builder-'+test.info().project.name+'.png'})
})
test('rejects corrupted geometry instead of claiming a successful load',async({page})=>{
 await page.route('**/chicago/preview.glb',route=>route.fulfill({status:200,body:'not a GLB'}))
 await page.goto('/streetverse-global-builder.html')
 await page.getByRole('button',{name:'Load district'}).click()
 await expect(page.getByRole('status')).toContainText('District could not load: Invalid GLB')
 await expect(page.getByRole('button',{name:'Walk forward'})).toBeDisabled()
})

test('no headset support keeps normal district controls available',async({page})=>{
 await page.addInitScript(()=>{Object.defineProperty(navigator,'xr',{configurable:true,value:undefined})})
 await page.goto('/streetverse-global-builder.html')
 await expect(page.locator('#xr-status')).toContainText('Headset AR/VR unavailable')
 await page.getByRole('button',{name:'Load district'}).click()
 await expect(page.getByRole('status')).toContainText('Chicago loaded')
 await expect(page.getByRole('button',{name:'Enter VR preview'})).toBeDisabled()
 await expect(page.getByRole('button',{name:'Enter AR model preview'})).toBeDisabled()
 await page.getByRole('button',{name:'Walk forward'}).click()
 await expect(page.locator('#inspect')).toContainText('z=-2.0')
})
test('XR session denial restores the standard controls',async({page})=>{
 await page.addInitScript(()=>{Object.defineProperty(navigator,'xr',{configurable:true,value:{
  isSessionSupported:async()=>true,
  requestSession:async()=>{throw new DOMException('Denied','NotAllowedError')}
 }})})
 await page.goto('/streetverse-global-builder.html')
 await page.getByRole('button',{name:'Load district'}).click()
 await expect(page.getByRole('status')).toContainText('Chicago loaded')
 await page.getByRole('button',{name:'Enter VR preview'}).click()
 await expect(page.locator('#xr-status')).toContainText('XR could not start')
 await expect(page.getByRole('button',{name:'Walk forward'})).toBeEnabled()
 await expect(page.getByRole('button',{name:'Load district'})).toBeEnabled()
})

test('Scripture reader hands chapter coordinates to studio and requires adaptation consent',async({page})=>{
 await page.context().route('https://bible-api.com/**',route=>route.fulfill({json:{translation_id:'kjv',verses:[{book_name:'Genesis',chapter:1,verse:1,text:'In the beginning God created the heaven and the earth.'}]}}))
 await page.goto('/metaverse-bible')
 const reader=page.locator('#reader')
 const studio=page.getByRole('region',{name:'Immersive book studio'})
 await expect(reader.getByRole('article',{name:'Genesis 1'})).toBeVisible({timeout:20000})
 await reader.getByRole('button',{name:'PREPARE IMMERSIVE CHAPTER'}).click()
 await expect(studio.getByLabel('Chapter or passage')).toHaveValue('Genesis 1')
 await expect(studio.getByLabel('Source or edition reference')).toHaveValue(/Connected KJV reader/)
 await studio.getByRole('button',{name:'PREPARE CHAPTER PREVIEW'}).click()
 await expect(studio.getByText('SCRIPTURE STUDY — RECONSTRUCTION, NOT SCRIPTURE TEXT',{exact:true})).toBeVisible()
 await expect(studio.getByRole('button',{name:'SEND SCENE TO WORLD FOUNDRY'})).toBeDisabled()
 await expect(studio.getByRole('button',{name:'PREPARE HOLOGPT ADAPTATION PROPOSAL'})).toBeDisabled()
 await studio.getByRole('checkbox').check()
 await expect(studio.getByRole('button',{name:'SEND SCENE TO WORLD FOUNDRY'})).toBeEnabled()
 await studio.getByLabel('Chapter or passage').fill('Genesis 2')
 await expect(studio.getByRole('button',{name:'SEND SCENE TO WORLD FOUNDRY'})).toHaveCount(0)
})
test('wrong chapter from Scripture provider is rejected before adaptation',async({page})=>{
 const valid={translation_id:'kjv',verses:[{book_name:'Genesis',chapter:1,verse:1,text:'In the beginning God created the heaven and the earth.'}]}
 const invalid={translation_id:'kjv',verses:[{book_name:'Genesis',chapter:2,verse:1,text:'Mismatched test fixture.'}]}
 const isRequestedChapter=(url:string,chapter:number)=>{const parsed=new URL(url);return parsed.origin==='https://bible-api.com'&&decodeURIComponent(parsed.pathname)==='/Genesis '+chapter}
 let mismatchedFixtureServed=0
 await page.route('https://bible-api.com/**',async route=>{
  const mismatch=isRequestedChapter(route.request().url(),3)
  if(mismatch)mismatchedFixtureServed++
  await route.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*','cache-control':'no-store'},body:JSON.stringify(mismatch?invalid:valid)})
 })
 await page.goto('/metaverse-bible')
 const reader=page.locator('#reader')
 const prepare=reader.getByRole('button',{name:'PREPARE IMMERSIVE CHAPTER'})
 await expect(reader.getByRole('article',{name:'Genesis 1'})).toBeVisible({timeout:20000})
 await reader.getByRole('spinbutton',{name:'Bible chapter'}).fill('3')
 await expect(prepare).toBeDisabled()
 await expect(reader.getByRole('article')).toHaveCount(0)
 const [response]=await Promise.all([
  page.waitForResponse(response=>isRequestedChapter(response.url(),3)),
  reader.getByRole('button',{name:'LOAD CHAPTER',exact:true}).click()
 ])
 expect(mismatchedFixtureServed).toBeGreaterThan(0)
 expect((await response.json()).verses[0].chapter).toBe(2)
 await expect(reader.getByRole('alert')).toContainText('Scripture response does not match the requested chapter',{timeout:20000})
 await expect(prepare).toBeDisabled()
 await expect(reader.getByRole('button',{name:'🌐 IMMERSIVE STUDY',exact:true})).toBeDisabled()
 await expect(reader.getByRole('article')).toHaveCount(0)
 await expect(reader.getByRole('button',{name:'READ ALOUD'})).toBeDisabled()
 await reader.getByRole('spinbutton',{name:'Bible chapter'}).fill('1')
 await reader.getByRole('button',{name:'LOAD CHAPTER',exact:true}).click()
 await expect(reader.getByRole('article',{name:'Genesis 1'})).toBeVisible()
 await expect(prepare).toBeEnabled()
})

test('Genesis study walk renders, completes three stations and returns to Scripture',async({page})=>{
 await page.context().route('https://bible-api.com/**',route=>route.fulfill({json:{translation_id:'kjv',verses:[{book_name:'Genesis',chapter:1,verse:1,text:'In the beginning God created the heaven and the earth.'}]}}))
 await page.goto('/metaverse-bible')
 const s=page.getByRole('region',{name:'Genesis interactive study'})
 await s.getByRole('button',{name:'ENTER GENESIS STUDY WALK'}).click()
 await expect(s.locator('canvas')).toBeVisible()
 await expect(s.getByRole('button',{name:'INSPECT STUDY STATION'})).toBeDisabled()
 for(const steps of [2,3,3]){
  for(let i=0;i<steps;i++)await s.getByRole('button',{name:'WALK FORWARD'}).click()
  await s.getByRole('button',{name:'INSPECT STUDY STATION'}).click()
 }
 await expect(s.getByTestId('genesis-study-progress')).toContainText('3/3')
 await expect(s.getByText(/Local study walk completed/)).toBeVisible()
 await s.getByRole('button',{name:'RETURN TO SCRIPTURE'}).click()
 await expect(s.locator('canvas')).toHaveCount(0)
 await expect(page.locator('#reader').getByRole('article',{name:'Genesis 1'})).toBeVisible()
})

test('chapter library completes an Exodus study and returns to matching source coordinates',async({page})=>{
 await page.route('https://bible-api.com/**',route=>{
  const url=new URL(route.request().url())
  const reference=decodeURIComponent(url.pathname).slice(1)
  const exodus=reference==='Exodus 14'
  const chapter=exodus?14:1
  const book=exodus?'Exodus':'Genesis'
  return route.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*','cache-control':'no-store'},body:JSON.stringify({translation_id:'kjv',verses:[{book_name:book,chapter,verse:1,text:exodus?'And the LORD spake unto Moses, saying,':'In the beginning God created the heaven and the earth.'}]})})
 })
 await page.goto('/metaverse-bible')
 await expect(page.locator('#reader').getByRole('article',{name:'Genesis 1'})).toBeVisible({timeout:20000})
 const s=page.getByRole('region',{name:'Interactive Bible chapter library'})
 await s.getByLabel('Study destination').selectOption('exodus')
 await s.getByRole('button',{name:'ENTER CHAPTER STUDY'}).click()
 await expect(s.locator('canvas')).toBeVisible()
 for(const steps of [2,3,3]){
  for(let i=0;i<steps;i++)await s.getByRole('button',{name:'WALK FORWARD'}).click()
  await s.getByRole('button',{name:'INSPECT STATION'}).click()
 }
 await expect(s.getByTestId('chapter-study-progress')).toContainText('3/3')
 const [chapterResponse]=await Promise.all([
  page.waitForResponse(r=>{const u=new URL(r.url());return u.origin==='https://bible-api.com'&&decodeURIComponent(u.pathname)==='/Exodus 14'}),
  s.getByRole('button',{name:'RETURN TO CHAPTER TEXT'}).click()
 ])
 expect((await chapterResponse.json()).verses[0].chapter).toBe(14)
 await expect(page.locator('#reader').getByRole('article',{name:'Exodus 14'})).toBeVisible({timeout:20000})
 await expect(s.locator('canvas')).toHaveCount(0)
 await s.getByLabel('Study destination').selectOption('temple')
 await s.getByRole('button',{name:'ENTER CHAPTER STUDY'}).click()
 await expect(s.getByTestId('chapter-study-progress')).toContainText('0/3')
})

test('generated district supports a complete local inspection mission',async({page})=>{
 await page.goto('/streetverse-global-builder.html')
 await page.getByRole('button',{name:'Load district'}).click()
 await expect(page.getByRole('status')).toContainText('Chicago loaded',{timeout:20000})
 const mission=page.getByRole('region',{name:'District inspection mission'})
 const inspect=mission.getByRole('button',{name:'Inspect nearby station'})
 const walk=page.getByRole('button',{name:'Walk forward'})
 const turn=page.getByRole('button',{name:'Turn right'})
 const reset=page.getByRole('button',{name:'Return to spawn'})
 await inspect.click()
 await expect(mission.locator('#mission-progress')).toContainText('0 / 3')
 for(const turns of [0,2,4]){
  await reset.click()
  for(let i=0;i<turns;i++)await turn.click()
  for(let i=0;i<6;i++)await walk.click()
  await inspect.click()
  await expect(mission.locator('#mission-progress')).toContainText((turns/2+1)+' / 3')
 }
 await expect(mission.locator('#mission-progress')).toContainText('Local inspection complete')
 await page.getByLabel('City',{exact:true}).selectOption('tampa')
 await page.getByRole('button',{name:'Load district'}).click()
 await expect(page.getByRole('status')).toContainText('Tampa loaded')
 await expect(mission.locator('#mission-progress')).toContainText('0 / 3')
})

test('guided business stop survives reload and stays scoped to one city',async({page})=>{
 await page.goto('/streetverse-global-builder.html')
 const load=page.getByRole('button',{name:'Load district'})
 await load.click()
 const guide=page.locator('#guide')
 await expect(guide).toBeEnabled({timeout:20000})
 await guide.click()
 await expect(guide).toHaveText(/Talk to/,{timeout:30000})
 await page.locator('#enter').click()
 await expect(page.locator('#inside canvas')).toBeVisible()
 await page.locator('#look').click()
 await page.locator('#leave').click()
 await expect(page.locator('#viewport canvas')).toBeVisible()
 await guide.click()
 await expect(page.locator('#route')).toContainText('1/16 visits')
 await page.reload()
 await load.click()
 await expect(page.locator('#route')).toContainText('1/16 visits',{timeout:20000})
 await page.locator('#city').selectOption('detroit')
 await load.click()
 await expect(page.locator('#route')).toContainText('0/16 visits',{timeout:20000})
})

for(const [id,name] of [['bj-stubbs','BJ Stubbs'],['jacobie-stubbs','Jacobie Stubbs'],['lateasia-monroe','LaTeasia Monroe']]){
 test('district player loads original rig and moves • '+name,async({page})=>{
  await page.goto('/streetverse-global-builder.html')
  await page.locator('#load').click()
  await expect(page.locator('#status')).toContainText('Chicago loaded',{timeout:20000})
  await page.locator('#cast').selectOption(id)
  await expect(page.locator('#cast-info')).toContainText(name+' · ',{timeout:27000})
  await page.locator('#walk').click()
  await expect(page.locator('#inspect')).toContainText('z=-2.0')
  await expect(page.locator('#cast-info')).toContainText('rig preview')
  const box=await page.locator('#viewport canvas').boundingBox()
  const view=page.viewportSize()
  if(view&&view.height>=650&&view.width>=350){
   expect(box).not.toBeNull()
   expect(box!.y+box!.height).toBeLessThanOrEqual(view.height)
  }
  await page.screenshot({path:'test-results/player-'+id+'-'+test.info().project.name+'.png'})
  await page.locator('#cast').selectOption({value:''})
  await expect(page.locator('#cast-info')).toHaveText('First-person view')
 })
}
test('invalid character bytes restore first person without swapping identities',async({page})=>{
 await page.route('**/BJ_Stubbs_REAL_SUIT_RIGGED_V15.glb',route=>route.fulfill({body:'invalid'}))
 await page.goto('/streetverse-global-builder.html')
 await page.locator('#cast').selectOption('bj-stubbs')
 await expect(page.locator('#cast-info')).toContainText('First-person view restored')
 await expect(page.locator('#cast')).toHaveValue('')
})

test('verified district survives a network interruption',async({page})=>{
 await page.goto('/streetverse-global-builder.html')
 await page.locator('#load').click()
 await expect(page.locator('#status')).toContainText('Chicago loaded',{timeout:20000})
 await expect.poll(()=>page.evaluate(async()=>!!(await caches.match('/generated-assets/global-builder/chicago/manifest.json')))).toBe(true)
 await page.route('**/global-builder/chicago/**',r=>r.abort())
 await page.locator('#load').click()
 await expect(page.locator('#load')).toBeEnabled()
 await expect(page.locator('#status')).toContainText('Chicago loaded')
})

test('direct game menu entry opens a district with the requested player and survives page restore',async({page})=>{
 await page.goto('/streetverse-global-builder.html?from=world&player=lateasia-monroe')
 await expect(page.locator('#status')).toContainText('Chicago loaded',{timeout:20000})
 await expect(page.locator('#cast-info')).toContainText('LaTeasia Monroe · 24 joints',{timeout:27000})
 await page.evaluate(()=>{
  window.dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true}))
  window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}))
 })
 await page.locator('#walk').click()
 await expect(page.locator('#inspect')).toContainText('z=-2.0')
 await expect(page.locator('#cast')).toHaveValue('lateasia-monroe')
})
test('unregistered menu entry cannot load an arbitrary model',async({page})=>{
 await page.goto('/streetverse-global-builder.html?from=world&player=unknown')
 await expect(page.locator('#cast')).toHaveValue('')
 await expect(page.locator('#walk')).toBeDisabled()
})
