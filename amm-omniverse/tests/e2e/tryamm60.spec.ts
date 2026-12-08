import {test,expect} from '@playwright/test'
import {TEMPLATE_CATALOG} from '../../src/business/templateCatalog'
import {TEMPLATE_SECTORS} from '../../src/business/templateSectors'
import {TEMPLATE_BENEFITS} from '../../src/business/templateBenefits'
import {TEMPLATE_DEMOS} from '../../src/business/templateDemos'
const builtinIds=TEMPLATE_CATALOG.map(t=>t.id)
const logisticsIds=builtinIds.filter(id=>TEMPLATE_SECTORS[id]==='Travel & Logistics')
const cards='#business-catalog .catalog-card'
async function expectCatalog(page: import('@playwright/test').Page, ids:string[]){
 await expect(page.locator(cards)).toHaveCount(ids.length)
 await expect(page.locator(cards+' a[href*="/site-demo.html?template="]')).toHaveCount(ids.length)
 for(const id of ids) await expect(page.locator(cards+' a[href="/site-demo.html?template='+encodeURIComponent(id)+'"]')).toHaveCount(1)
}
test.beforeEach(async({page})=>{
 await page.route('**/api/templates/catalog',route=>route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({ok:true,templates:[],checkoutEnabled:false})}))
})
test('all built-in websites display on the catalog without requiring sign in',async({page})=>{
 await page.goto('/business-app.html')
 await expect(page.getByRole('heading',{name:/Build a business/})).toBeVisible()
 expect(builtinIds.length).toBeGreaterThanOrEqual(136)
 expect(new Set(builtinIds).size).toBe(builtinIds.length)
 for (let i=1;i<=136;i++) expect(builtinIds).toContain(String(i).padStart(2,'0'))
 for (const registry of [TEMPLATE_SECTORS,TEMPLATE_BENEFITS,TEMPLATE_DEMOS]) {
  expect(Object.keys(registry).sort()).toEqual([...builtinIds].sort())
 }
 for (const id of builtinIds) {
  expect(TEMPLATE_BENEFITS[id].description.trim()).not.toBe('')
  expect(TEMPLATE_DEMOS[id].items.length).toBeGreaterThan(0)
 }
 await expectCatalog(page,builtinIds)
 await expect(page.locator('#funding-hub')).toBeVisible()
 await expect(page.locator('canvas')).toHaveCount(0)
})
test('Beautyverse leads to a complete hair salon site with logo and services',async({page})=>{
 await page.goto('/site-demo.html?template=01')
 await expect(page.locator('.full-beauty-links')).toBeVisible()
 await page.locator('.full-beauty-links a[href*="template=55"]').click()
 await expect(page).toHaveURL(/template=55/)
 await expect(page.getByRole('heading',{name:/Style with confidence/})).toBeVisible()
 await expect(page.locator('.full-art img.design-hero-photo, .full-art svg[aria-label*="original animated sample logo"]')).toHaveCount(1)
 await expect(page.locator('.full-art img.design-hero-photo, .full-art svg[aria-label*="original animated sample logo"]')).toBeVisible()
 await expect(page.locator('.full-card')).toHaveCount(3)
 await expect(page.locator('.full-form form')).toBeVisible()
})
test('new templates include complete pages and sample e-commerce interaction',async({page})=>{
 for(const id of ['56','57','58','59','60']){
  await page.goto('/site-demo.html?template='+id)
  await expect(page.locator('.full-site')).toBeVisible()
  await expect(page.locator('.full-card')).toHaveCount(3)
  await expect(page.locator('.full-footer')).toBeVisible()
 }
 await page.goto('/site-demo.html?template=58')
 await page.locator('.full-card button').first().click()
 await expect(page.locator('.full-bag')).toContainText('1 items')
 await page.locator('.full-bag button').last().click()
 await expect(page.locator('.full-status[role=status]')).toContainText('Demo checkout only')
})
test('Omni Box previews an interactive six-scene storyboard and opens Holo Drama',async({page})=>{
 await page.goto('/omni-box')
 await expect(page.getByRole('heading',{name:'Preview your episode scenes'})).toBeVisible()
 await expect(page.locator('.omni-board-explainer')).toContainText('Scene 1 of 6')
 await page.getByRole('button',{name:'Next scene →'}).click()
 await expect(page.locator('.omni-board-explainer')).toContainText('Scene 2 of 6')
 await page.getByRole('button',{name:'▶ Play storyboard'}).click()
 await expect(page.getByRole('button',{name:'Pause storyboard'})).toBeVisible()
 await page.getByRole('button',{name:'Pause storyboard'}).click()
 await page.getByRole('button',{name:'SEND OUTLINE TO HOLO DRAMA →'}).click()
 await expect(page).toHaveURL(/holo-drama\?from=omni-box/)
})

test('CNA, rideshare and food delivery websites open with their own sample workflows',async({page})=>{
 for(const id of ['67','68','69']){
  await page.goto('/site-demo.html?template='+id)
  await expect(page.locator('.full-site')).toBeVisible()
  await expect(page.locator('.full-card')).toHaveCount(3)
  await expect(page.locator('.full-form form')).toBeVisible()
 }
 await page.goto('/site-demo.html?template=69')
 await page.locator('.full-card button').first().click()
 await expect(page.locator('.full-bag')).toContainText('1 items')
 await page.goto('/site-demo.html?template=68')
 await expect(page.locator('.full-service-bridge')).toContainText('Driver interest')
})

test('logistics quick filter and ten individual website demos are visible',async({page})=>{
 await page.goto('/business-app.html')
 await page.getByRole('button',{name:'Explore Logistics & Holo Delivery'}).click()
 expect(logisticsIds.length).toBeGreaterThanOrEqual(32)
 await expectCatalog(page,logisticsIds)
 await page.getByRole('button',{name:'Show all businesses'}).click()
 await expectCatalog(page,builtinIds)
 for(const id of ['76','77','78','79','80','81','82','83','84','85']){
  await page.goto('/site-demo.html?template='+id)
  await expect(page.locator('.full-site')).toBeVisible()
  await expect(page.locator('.full-card')).toHaveCount(3)
  await expect(page.locator('.full-logistics-network')).toBeVisible()
  await expect(page.locator('.full-form form')).toBeVisible()
 }
})
