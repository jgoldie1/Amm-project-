import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
const browser=await chromium.launch()
try{
 const page=await browser.newPage({viewport:{width:375,height:550},hasTouch:true,isMobile:true})
 const errors=[]
 page.on('pageerror',error=>errors.push(error.message))
 await page.goto(pathToFileURL(resolve('acceptance-evidence/StreetVerse-Replay.html')).href)
 const next=page.locator('#next'),status=page.locator('#step')
 await next.tap()
 await page.reload()
 assert.equal(await status.textContent(),'1 / 16 visited')
 await page.locator('#prev').tap()
 assert.equal(await status.textContent(),'0 / 16 visited')
 await page.locator('#manual').check()
 await next.tap()
 assert.equal(await status.textContent(),'0 / 16 visited')
 await page.locator('#manual').uncheck()
 for(let i=0;i<16;i++)await next.tap()
 assert.equal(await status.textContent(),'16 / 16 visited')
 await page.locator('#city').selectOption('detroit')
 assert.equal(await status.textContent(),'0 / 16 visited')
 await page.locator('#city').selectOption('chicago')
 assert.equal(await status.textContent(),'16 / 16 visited')
 await next.tap()
 assert.equal(await status.textContent(),'0 / 16 visited')
 await page.screenshot({path:'acceptance-evidence/replay.png',fullPage:true})
 assert.deepEqual(errors,[])
}finally{await browser.close()}
