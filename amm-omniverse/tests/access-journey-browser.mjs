import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
const browser=await chromium.launch()
try{
 const page=await browser.newPage({viewport:{width:375,height:550},isMobile:true,hasTouch:true})
 page.setDefaultTimeout(9000)
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.goto(pathToFileURL(resolve('acceptance-evidence/StreetVerse-Step-Free.html')).href)
 await page.tap('#start')
 const act=page.locator('#act')
 await act.tap()
 await page.waitForTimeout(250)
 await act.tap()
 assert.equal(await act.textContent(),'Resume')
 await act.tap()
 await page.waitForFunction(()=>document.querySelector('#act').textContent==='Roll to entrance')
 await page.tap('#motion')
 for(let i=0;i<2;i++)await act.tap()
 await page.reload()
 await page.tap('#start')
 assert.equal(await act.textContent(),'Lift to floor 2')
 await page.tap('#motion')
 await act.tap()
 await page.screenshot({path:'acceptance-evidence/lift.png'})
 await page.setViewportSize({width:667,height:375})
 assert(await act.evaluate(b=>{const r=b.getBoundingClientRect();return r.height>=44&&r.bottom<=innerHeight&&document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===b}))
 for(let i=0;i<6;i++)await act.tap()
 assert.match(await page.textContent('#mission'),/^2\/16/)
 await page.tap('#exit-trip')
 await page.tap('#start')
 assert.match(await page.textContent('#mission'),/^2\/16/)
 assert.deepEqual(errors,[])
}finally{await browser.close()}
