import {test,expect} from '@playwright/test'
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
