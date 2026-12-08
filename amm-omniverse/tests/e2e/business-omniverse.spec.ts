import {test,expect} from '@playwright/test'
import {readFile} from 'node:fs/promises'
import {TEMPLATE_CATALOG} from '../../src/business/templateCatalog'
import {builtinTemplatePriceCents} from '../../src/business/templatePricing2027'

test('flagship opportunity exchange filters real catalog inventory without payment',async({page})=>{
 await page.route('**/api/**',route=>route.fulfill({status:503,contentType:'application/json',body:JSON.stringify({ok:false,error:'Isolated acceptance test'})}))
 await page.goto('/business-app.html#business-omniverse')
 const hub=page.locator('#business-omniverse')
 await expect(hub.getByRole('heading',{name:'The TRYAMM Business Omniverse'})).toBeVisible()
 await expect(hub.locator('article')).toHaveCount(6)
 const finder=hub.locator('#opportunity-finder')
 await expect(finder.getByText(TEMPLATE_CATALOG.length+' matching business ideas',{exact:true})).toBeVisible()
 await finder.getByLabel('Maximum DIY website budget').selectOption('4900')
 const starterCount=TEMPLATE_CATALOG.filter(t=>builtinTemplatePriceCents(t.id)<=4900).length
 await expect(finder.getByText(starterCount+' matching business ideas',{exact:true})).toBeVisible()
 await finder.getByLabel('Maximum DIY website budget').selectOption('any')
 await finder.getByLabel('Search business opportunities').fill('Small Business Bookkeeping & Payroll Support')
 await expect(finder.getByText('1 matching business ideas',{exact:true})).toBeVisible()
 await expect(finder.getByRole('link',{name:/Small Business Bookkeeping/})).toHaveAttribute('href','/site-demo.html?template=136')
 await finder.getByLabel('Search business opportunities').fill('zz-no-matching-business-zz')
 await expect(finder.getByText('0 matching business ideas',{exact:true})).toBeVisible()
})

test('customer request remains local and cannot authorize sharing or charging',async({page})=>{
 await page.route('**/api/**',route=>route.fulfill({status:503,contentType:'application/json',body:JSON.stringify({ok:false,error:'Isolated acceptance test'})}))
 await page.goto('/business-app.html#customer-request')
 const form=page.locator('#customer-request')
 const button=form.getByRole('button',{name:'Download customer request draft'})
 await expect(button).toBeDisabled()
 await form.getByLabel('Requested business category').selectOption({index:1})
 await form.getByLabel('Describe the service you need').fill('Fictional request for a sample business consultation')
 await expect(button).toBeEnabled()
 const pending=page.waitForEvent('download')
 await button.click()
 const download=await pending
 expect(download.suggestedFilename()).toBe('TRYAMM-customer-request-draft.json')
 const path=await download.path()
 expect(path).not.toBeNull()
 const draft=JSON.parse(await readFile(path!,'utf8'))
 expect(draft.status).toBe('local-draft-not-submitted')
 expect(draft.request).toBe('Fictional request for a sample business consultation')
 expect(draft.consentToShare).toBe(false)
 expect(draft.matchConfirmed).toBe(false)
 expect(draft.chargeAuthorized).toBe(false)
 await expect(form.getByRole('status')).toContainText('No business was contacted')
})
