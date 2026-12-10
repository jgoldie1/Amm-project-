import {test,expect} from '@playwright/test'
import {readFile} from 'node:fs/promises'
test('HoloHuman appearance, customization, local exports and commerce gates',async({page})=>{
 await page.goto('/holohuman.html')
 await expect(page.getByRole('heading',{name:'Meet ARIA & NOVA'})).toBeVisible()
 await page.getByRole('button',{name:'NOVA · Interactive instructor',exact:true}).click()
 const modes=page.getByRole('group',{name:'Appearance mode'})
 for(const mode of ['Classic','Animated','Manga / Anime','3D-style','Holographic','Spatial lab']){
  await modes.getByRole('button',{name:mode,exact:true}).click()
  await expect(page.locator('.stage')).toHaveAttribute('data-appearance',mode)
  if(mode==='3D-style'||mode==='Holographic')await expect(page.locator('.stage').getByRole('status')).toContainText(/Procedural jointed 3D prototype|3D is unavailable|Graphics context lost/)
 }
 await modes.getByRole('button',{name:'Manga / Anime',exact:true}).click()
 await page.getByRole('checkbox',{name:'Enable custom character'}).check()
 await page.getByLabel('Character name',{exact:true}).fill('Test original')
 await page.getByRole('combobox',{name:'Expression',exact:true}).selectOption('Serious')
 await expect(page.locator('.stage h3')).toContainText('Test original')
 await page.getByRole('button',{name:'Animate greeting',exact:true}).click()
 await page.getByRole('button',{name:'Stop motion',exact:true}).click()
 async function exported(name:string){
  const pending=page.waitForEvent('download')
  await page.getByRole('button',{name,exact:true}).click()
  const file=await pending
  const path=await file.path()
  expect(path).not.toBeNull()
  return JSON.parse(await readFile(path!,'utf8'))
 }
 const profile=await exported('Download personality configuration')
 expect(profile.customization.name).toBe('Test original')
 expect(profile.status).toBe('local-configuration-not-trained')
 await expect(page.getByRole('button',{name:'Download AI PASS request draft'})).toBeDisabled()
 await page.getByLabel('What help do you need?').fill('Synthetic test request')
 const pass=await exported('Download AI PASS request draft')
 expect(pass).toMatchObject({consentToShare:false,humanAssigned:false,chargeAuthorized:false})
 await page.getByLabel('Original design title').fill('Synthetic original character')
 await expect(page.getByRole('button',{name:'Download character listing draft'})).toBeDisabled()
 await page.getByRole('checkbox',{name:'I hold the necessary rights to this original design.'}).check()
 await page.getByRole('checkbox',{name:'This listing excludes biometric data and real-person likenesses.'}).check()
 const listing=await exported('Download character listing draft')
 expect(listing).toMatchObject({published:false,paymentEnabled:false,payoutAuthorized:false,licenseIssued:false,rightsVerified:false})
 expect(listing.creatorShareCents+listing.platformShareCents).toBe(listing.priceCents)
})
