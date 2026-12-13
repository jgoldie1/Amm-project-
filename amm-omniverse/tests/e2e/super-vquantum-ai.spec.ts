import {test,expect} from '@playwright/test'

test('Super VQuantum: role and provider routing, local command isolation',async({page})=>{
  const requests:Record<string,unknown>[]=[]
  let modelRequests=0
  await page.route('**/api/**',async route=>{
    const path=new URL(route.request().url()).pathname
    if(path==='/api/ai/answer'||path==='/api/ai/agent'){
      modelRequests++
      requests.push(route.request().postDataJSON())
      return route.fulfill({json:{answer:'Verified test reply',provider:'openai',agent:'LyonsTec AI'}})
    }
    return route.fulfill({json:{ok:true,provider:'test-provider',results:[]}})
  })
  await page.goto('/holohuman.html?mode=holographic&guide=nova')
  await expect(page.getByRole('log',{name:'HoloGPT conversation'})).toBeVisible()
  await page.getByRole('button',{name:'FAST',exact:true}).click()
  await page.getByLabel('Ask',{exact:true}).selectOption('lyons')
  await page.getByLabel('AI provider',{exact:true}).selectOption('openai')
  await page.getByLabel('Message HoloGPT').fill('Review a synthetic engineering plan')
  await page.getByRole('button',{name:'SEND',exact:true}).click()
  await expect(page.getByRole('log',{name:'HoloGPT conversation'})).toContainText('Verified test reply')
  expect(requests).toHaveLength(1)
  expect(requests[0]).toMatchObject({role:'lyons',providerPreference:'openai',sourceMode:'fast'})
  await page.getByRole('button',{name:'Open Jarvis Local',exact:true}).click()
  const local=page.getByRole('region',{name:'Jarvis Local'})
  await local.getByLabel('Jarvis command').fill('open nova')
  await local.getByRole('button',{name:'Send',exact:true}).click()
  await expect(local.getByRole('link',{name:'NOVA',exact:true})).toHaveAttribute('href','/holohuman.html?mode=holographic&guide=nova')
  await local.getByLabel('Jarvis command').fill('send money')
  await local.getByRole('button',{name:'Send',exact:true}).click()
  await expect(local.getByRole('link',{name:'NOVA',exact:true})).toHaveCount(0)
  expect(modelRequests).toBe(1)
  await page.getByRole('button',{name:'Return to HoloGPT',exact:true}).click()
  await expect(page.getByRole('log',{name:'HoloGPT conversation'})).toContainText('Verified test reply')
  await expect(page.getByLabel('Message HoloGPT')).toBeVisible()
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBe(true)
})
