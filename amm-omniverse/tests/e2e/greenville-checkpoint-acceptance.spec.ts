import {test,expect} from '@playwright/test'

const key='tryamm.greenville.birthday.stage.v2'
const checkpoints=['Campus Arrival','Jacobie Mansion and Suite 01','Fraternity House','Sorority Residence','Academic Hall and Student Union','Athletics and Sports','Birthday Courtyard','Birthday HoloReel']
const states=[...Array.from({length:9},(_,n)=>({raw:String(n),expected:n})),{raw:'-3',expected:0},{raw:'99',expected:8},{raw:'invalid',expected:0},{raw:'2.9',expected:2}]
test.beforeEach(async({page,baseURL})=>{
 if(!baseURL) throw new Error('Missing configured browser base URL')
 const origin=new URL(baseURL).origin
 // No external services or real transactions in this browser acceptance lane.
 await page.route('**/*',route=>{
  const url=new URL(route.request().url())
  return url.origin===origin&&['GET','HEAD'].includes(route.request().method())&&!url.pathname.startsWith('/api/')?route.continue():route.abort()
 })
})
for(const {raw,expected} of states){
 test('Greenville saved checkpoint refresh: '+raw,async({page})=>{
  await page.goto('/greenville-university.html')
  const panel=page.locator('[data-greenville-progress]')
  await expect(panel.locator('[data-progress-count]')).toHaveText('0 of 8 checkpoints')
  await page.evaluate(({key,raw})=>localStorage.setItem(key,raw),{key,raw})
  await panel.locator('[data-progress-refresh]').click()
  await expect(panel.locator('[data-progress-count]')).toHaveText(expected+' of 8 checkpoints')
  await expect(panel.locator('progress')).toHaveJSProperty('value',expected)
  if(expected===8)await expect(panel.locator('[aria-current="step"]')).toHaveCount(0)
  else await expect(panel.locator('[aria-current="step"]')).toContainText(checkpoints[expected])
  await page.reload()
  await expect(panel.locator('[data-progress-count]')).toHaveText(expected+' of 8 checkpoints')
 })
}
for(const stage of [0,4,8]){
 test('Greenville resume button navigates to selected original-character route at checkpoint '+stage,async({page})=>{
  await page.addInitScript(({key,stage})=>localStorage.setItem(key,String(stage)),{key,stage})
  await page.goto('/greenville-university.html')
  const resume=page.locator('[data-progress-resume]')
  await expect(resume).toHaveText(stage===8?'Replay Greenville campus':'Continue birthday mission')
  // Intercept destination document: verify navigation without claiming gameplay passed.
  await page.route('**/streetverse?*',route=>route.fulfill({status:200,contentType:'text/html',body:'<!doctype html><title>Isolated navigation destination</title>'}))
  await resume.click()
  await expect(page).toHaveURL(url=>url.pathname==='/streetverse'&&url.searchParams.get('core')==='1'&&url.searchParams.get('character')==='jacobie'&&url.searchParams.get('world')==='greenville'&&url.searchParams.getAll('graphics').join(',')==='character')
 })
}
