import {test,expect} from '@playwright/test'
import {readFile} from 'node:fs/promises'
import {TEMPLATE_CATALOG} from '../../src/business/templateCatalog'
import {TEMPLATE_BENEFITS} from '../../src/business/templateBenefits'
import {TEMPLATE_DEMOS} from '../../src/business/templateDemos'
import {builtinTemplatePriceCents,proposedPackagePriceCents,DIGITAL_PRODUCT_OFFERS} from '../../src/business/templatePricing2027'
import {TEMPLATE_TIERS,proposedTier,digitalOffersFor,DIGITAL_PRODUCT_OFFERS as commercialProducts} from '../../src/business/commercialOffers'
import {digitalProductDraft} from '../../src/business/digitalProductDrafts'
import {businessPlanningDraft} from '../../src/business/digitalPlanningDraft'

test('every registered template has a valid quote and personalized planning draft',()=>{
 const counts=new Map<number,number>()
 expect(TEMPLATE_CATALOG.length).toBe(136)
 for(const t of TEMPLATE_CATALOG){
  const price=builtinTemplatePriceCents(t.id)
  counts.set(price,(counts.get(price)||0)+1)
  expect(proposedPackagePriceCents(price,49)).toBe(price)
  expect(proposedPackagePriceCents(price,149)).toBe(price+10000)
  expect(proposedPackagePriceCents(price,299)).toBe(price+25000)
  const draft=businessPlanningDraft({...t,...TEMPLATE_BENEFITS[t.id],demo:TEMPLATE_DEMOS[t.id],priceCents:price})
  expect(draft).toContain('Template '+t.id+' · '+t.name)
  expect(draft).toContain(t.audience)
  for(const [name] of TEMPLATE_DEMOS[t.id].items)expect(draft).toContain(name)
  expect(draft).toContain('Paid ordering and fulfillment are not activated.')
 }
 expect([...counts.entries()].sort((a,b)=>a[0]-b[0])).toEqual([[4900,16],[9900,70],[12900,50]])
 expect(new Set(DIGITAL_PRODUCT_OFFERS.map(p=>p.id)).size).toBe(11)
 expect(DIGITAL_PRODUCT_OFFERS.every(p=>Number.isSafeInteger(p.priceCents)&&p.priceCents>0)).toBe(true)
 for(const invalid of ['00','137','1','custom-abc','__proto__'])expect(()=>builtinTemplatePriceCents(invalid)).toThrow()
 for(const invalid of [-1,NaN,1.5,Infinity])expect(()=>proposedPackagePriceCents(invalid,49)).toThrow()
 expect(()=>proposedPackagePriceCents(4900,1)).toThrow()
})

test('starter and advanced website quotes update and export a free planning worksheet',async({page})=>{
 await page.route('**/api/**',route=>route.fulfill({status:503,contentType:'application/json',body:JSON.stringify({ok:false,error:'Isolated test'})}))
 await page.goto('/business-app.html')
 const store=page.locator('#template-store')
 await store.getByRole('button',{name:/^#01 ·/}).click()
 await expect(store.locator('.quote')).toContainText('Proposed price: $49 once')
 await store.getByRole('button',{name:/^#136 ·/}).click()
 await expect(store.locator('.quote')).toContainText('Proposed price: $129 once')
 await store.getByLabel('Website package',{exact:true}).selectOption('launch')
 await expect(store.locator('.quote')).toContainText('Proposed price: $229 once')
 await store.getByText('Free editable business planning preview · Small Business Bookkeeping & Payroll Support',{exact:true}).click()
 const pending=page.waitForEvent('download')
 await store.getByRole('button',{name:'Download free planning worksheet',exact:true}).click()
 const download=await pending
 expect(download.suggestedFilename()).toBe('TRYAMM-business-plan-136.txt')
 const path=await download.path()
 expect(path).not.toBeNull()
 const body=await readFile(path!,'utf8')
 expect(body).toContain('Small Business Bookkeeping & Payroll Support')
 expect(body).toContain('Paid ordering and fulfillment are not activated.')
 await expect(store.getByRole('button',{name:'Paid checkout & launch — not activated',exact:true})).toBeDisabled()
})

test('all 1496 industry product previews have distinct identity, price and safety disclosure',()=>{
 const variants=new Set<string>()
 for(const t of TEMPLATE_CATALOG){
  const listing={...t,...TEMPLATE_BENEFITS[t.id],demo:TEMPLATE_DEMOS[t.id],priceCents:builtinTemplatePriceCents(t.id)}
  for(const p of DIGITAL_PRODUCT_OFFERS){
   const draft=digitalProductDraft(listing,p.id)
   expect(draft).toContain('Template '+t.id+' · '+t.name)
   expect(draft).toContain(p.name)
   expect(draft).toContain('Proposed list price: $'+(p.priceCents/100).toFixed(2))
   expect(draft).toContain('Free editable planning preview; not a completed paid product.')
   expect(draft).toContain('No purchase, subscription, submission or external service is activated.')
   expect(variants.has(draft)).toBe(false)
   variants.add(draft)
  }
  expect(()=>digitalProductDraft(listing,'unknown')).toThrow()
 }
 expect(variants.size).toBe(1496)
})

test('customer can download each of the eleven product previews without paid checkout',async({page})=>{
 await page.route('**/api/**',route=>route.fulfill({status:503,contentType:'application/json',body:JSON.stringify({ok:false,error:'Isolated test'})}))
 await page.goto('/business-app.html')
 const store=page.locator('#template-store')
 await store.getByRole('button',{name:/^#136 ·/}).click()
 await store.getByText('Optional digital products for Small Business Bookkeeping & Payroll Support',{exact:true}).click()
 for(const p of DIGITAL_PRODUCT_OFFERS){
  const pending=page.waitForEvent('download')
  await store.getByRole('button',{name:'Download free '+p.name+' preview',exact:true}).click()
  const file=await pending
  expect(file.suggestedFilename()).toBe('TRYAMM-136-'+p.id+'-preview.txt')
  const path=await file.path()
  expect(path).not.toBeNull()
  const body=await readFile(path!,'utf8')
  expect(body).toContain(p.name)
  expect(body).toContain('Template 136 · Small Business Bookkeeping & Payroll Support')
 }
 await expect(store.getByRole('button',{name:'Paid checkout & launch — not activated',exact:true})).toBeDisabled()
})

test('commercial offers use the same price and product identity as the website studio',()=>{
 expect(commercialProducts).toEqual(DIGITAL_PRODUCT_OFFERS)
 const skus=new Set<string>()
 for(const t of TEMPLATE_CATALOG){
  expect(TEMPLATE_TIERS[proposedTier(t.id)].priceCents).toBe(builtinTemplatePriceCents(t.id))
  for(const offer of digitalOffersFor(t.id,t.name)){
   expect(offer.purchaseEnabled).toBe(false)
   expect(offer.status).toBe('planned-not-deliverable')
   expect(offer.priceCents).toBe(DIGITAL_PRODUCT_OFFERS.find(p=>p.id===offer.id)?.priceCents)
   expect(skus.has(offer.sku)).toBe(false)
   skus.add(offer.sku)
  }
 }
 expect(skus.size).toBe(1496)
})
