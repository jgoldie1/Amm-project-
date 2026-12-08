import {test,expect} from '@playwright/test'

test.beforeEach(async({page,baseURL})=>{
 if(!baseURL) throw new Error('Missing base URL')
 const origin=new URL(baseURL).origin
 await page.route('**/*',route=>{
  const req=route.request(),url=new URL(req.url())
  return url.origin===origin&&['GET','HEAD'].includes(req.method())&&!url.pathname.startsWith('/api/')?route.continue():route.abort()
 })
 await page.goto('/holohuman.html')
 await page.getByRole('button',{name:'NOVA · Interactive instructor',exact:true}).click()
 await expect(page.locator('.stage h3')).toHaveText('NOVA · Interactive instructor')
})
for(const mode of ['Classic','Animated','Manga / Anime','3D-style','Holographic','Spatial lab']){
 test('NOVA instructor appearance '+mode,async({page})=>{
  const button=page.getByRole('group',{name:'Appearance mode'}).getByRole('button',{name:mode,exact:true})
  await button.click()
  await expect(button).toHaveAttribute('aria-pressed','true')
  await expect(page.locator('.stage')).toHaveAttribute('data-appearance',mode)
  if(mode==='Classic'||mode==='Spatial lab') await expect(page.getByRole('button',{name:'Animate greeting',exact:true})).toBeDisabled()
  if(mode==='Holographic') await expect(page.locator('.stage')).toContainText('Screen-based holographic effect, not a physical projection.')
 })
}
test('NOVA scripted lesson and honest assistant limits',async({page})=>{
 await page.getByRole('button',{name:'Try a sample conversation',exact:true}).click()
 await expect(page.getByText('Demo: choose a topic, set a learning goal and practice one example.',{exact:true})).toBeVisible()
 await page.getByRole('button',{name:'Try assistant limits',exact:true}).click()
 await expect(page.getByText('Demo: I cannot make calls, send messages or access your accounts.',{exact:true})).toBeVisible()
})
test('NOVA to ARIA switch clears prior instructor response',async({page})=>{
 await page.getByRole('button',{name:'Try a sample conversation',exact:true}).click()
 await page.getByRole('button',{name:'ARIA · Executive secretary',exact:true}).click()
 await expect(page.getByText('Demo: choose a topic, set a learning goal and practice one example.',{exact:true})).toHaveCount(0)
 await expect(page.locator('.stage h3')).toHaveText('ARIA · Executive secretary')
})
test('NOVA animated greeting can be stopped',async({page})=>{
 await page.getByRole('group',{name:'Appearance mode'}).getByRole('button',{name:'Animated',exact:true}).click()
 await page.getByRole('button',{name:'Animate greeting',exact:true}).click()
 await expect(page.getByRole('button',{name:'Stop motion',exact:true})).toHaveAttribute('aria-pressed','true')
 await page.getByRole('button',{name:'Stop motion',exact:true}).click()
 await expect(page.getByRole('button',{name:'Animate greeting',exact:true})).toHaveAttribute('aria-pressed','false')
})
test('NOVA instructor custom name updates and resets',async({page})=>{
 const enable=page.getByRole('checkbox',{name:'Enable custom character'})
 await enable.check()
 await page.getByLabel('Character name',{exact:true}).fill('Test instructor')
 await expect(page.locator('.stage h3')).toHaveText('Test instructor · Interactive instructor')
 await enable.uncheck()
 await expect(page.locator('.stage h3')).toHaveText('NOVA · Interactive instructor')
})
