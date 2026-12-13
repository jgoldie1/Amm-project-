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

test('HoloVerse opens the holographic stage and the selected host chats through HoloGPT', async ({page}) => {
 await page.route('**/api/ai/health', route => route.fulfill({json:{ok:true,provider:'test-provider'}}))
 await page.route('**/api/oracle/search', route => route.fulfill({json:{results:[]}}))
 await page.route('**/api/ai/answer', route => {
  const {question} = route.request().postDataJSON()
  const host = question.includes('Respond as NOVA') ? 'NOVA' : 'ARIA'
  return route.fulfill({json:{answer:host+' test reply',provider:'test-provider'}})
 })
 await page.goto('/holoverse')
 await page.getByRole('button',{name:/HoloHuman/}).click()
 await expect(page).toHaveURL(/\/holohuman\.html\?mode=holographic$/)
 await expect(page.locator('.stage')).toHaveAttribute('data-appearance','Holographic')

 const chat = page.getByRole('log',{name:'HoloGPT conversation'})
 await page.getByRole('button',{name:'NOVA · Interactive instructor',exact:true}).click()
 await page.getByRole('textbox',{name:'Message HoloGPT'}).fill('Explain a musical scale.')
 await page.getByRole('button',{name:'SEND',exact:true}).click()
 await expect(chat).toContainText('NOVA test reply')
 await expect(chat).toContainText('Explain a musical scale.')

 await page.route('**/api/ai/answer', route => route.fulfill({status:503,json:{error:'Provider unavailable'}}))
 await page.getByRole('textbox',{name:'Message HoloGPT'}).fill('Give me another example.')
 await page.getByRole('button',{name:'SEND',exact:true}).click()
 await expect(chat).toContainText('Provider unavailable')
 await expect(page.getByRole('link',{name:'HoloVerse',exact:true})).toHaveAttribute('href','/holoverse')
})

test('voice drafts require Send and mute clears the stage caption', async ({page}) => {
 await page.addInitScript(() => {
  class Mic {
   onresult?: (event:unknown)=>void
   start(){this.onresult?.({results:[{isFinal:true,0:{transcript:'Help plan my day'}}]})}
   abort(){}
  }
  Object.defineProperty(window,'SpeechRecognition',{value:Mic})
  Object.defineProperty(window,'SpeechSynthesisUtterance',{value:class {constructor(public text:string){}}})
  Object.defineProperty(window,'speechSynthesis',{value:{
   getVoices:()=>[{localService:true,lang:'en-US'}],
   speak:(line:{onstart:()=>void})=>line.onstart(),
   cancel(){},addEventListener(){},removeEventListener(){}
  }})
 })
 await page.route('**/api/ai/health',route=>route.fulfill({json:{ok:true}}))
 await page.route('**/api/oracle/search',route=>route.fulfill({json:{results:[]}}))
 await page.route('**/api/ai/answer',route=>route.fulfill({json:{answer:'Choose a priority.'}}))
 await page.goto('/holohuman.html?mode=holographic')
 const button=(name:string)=>page.getByRole('button',{name,exact:true})
 await button('Tap to talk').click()
 await expect(page.getByLabel('Message HoloGPT')).toHaveValue('Help plan my day')
 await expect(button('Read reply')).toBeDisabled()
 await button('SEND').click()
 await button('Read reply').click()
 await expect(page.locator('.host-caption')).toHaveText('Choose a priority.')
 await button('Mute').click()
 await expect(page.locator('.host-caption')).toHaveCount(0)
 await button('Read reply').click()
 await button('NOVA · Interactive instructor').click()
 await expect(page.locator('.host-caption')).toHaveCount(0)
})


test('Super VQuantum iPhone-style voice fallback keeps draft and browser-default playback usable',async({page})=>{
  await page.addInitScript(()=>{
    Object.defineProperty(window,'SpeechRecognition',{value:undefined})
    Object.defineProperty(window,'webkitSpeechRecognition',{value:undefined})
    Object.defineProperty(window,'SpeechSynthesisUtterance',{value:class {constructor(public text:string){}}})
    Object.defineProperty(window,'speechSynthesis',{value:{getVoices:()=>[],speak:(line:{onstart:()=>void})=>line.onstart(),cancel(){}}})
  })
  let requests=0
  await page.route('**/api/**',route=>{
    if(new URL(route.request().url()).pathname==='/api/ai/answer'){
      requests++
      return route.fulfill({json:{answer:'Hello from NOVA',provider:'test-provider'}})
    }
    return route.fulfill({json:{ok:true,results:[]}})
  })
  await page.goto('/holohuman.html?mode=holographic&guide=nova')
  await page.getByRole('button',{name:'Keyboard mic',exact:true}).click()
  const composer=page.getByLabel('Message HoloGPT')
  await expect(composer).toBeFocused()
  await composer.fill('Synthetic keyboard dictation')
  expect(requests).toBe(0)
  await page.getByRole('button',{name:'SEND',exact:true}).click()
  await expect(page.getByRole('log',{name:'HoloGPT conversation'})).toContainText('Hello from NOVA')
  expect(requests).toBe(1)
  await page.getByRole('button',{name:'Read reply',exact:true}).click()
  await expect(page.locator('.host-caption')).toHaveText('Hello from NOVA')
  await page.getByRole('button',{name:'Mute',exact:true}).click()
  await expect(page.locator('.host-caption')).toHaveCount(0)
})
