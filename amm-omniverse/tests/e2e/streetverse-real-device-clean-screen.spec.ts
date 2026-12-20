import {test,expect} from '@playwright/test'
test('iPhone-sized StreetVerse starts with optional HUD hidden and movement reachable',async({page})=>{
 test.setTimeout(120000)
 page.setDefaultTimeout(15000)
 console.log('[clean-screen] navigation')
 await page.setViewportSize({width:375,height:550})
 await page.goto('/streetverse?core=1&bj=v15')
 const root=page.locator('[data-streetverse-world-root]')
 await expect(root).toHaveAttribute('data-hud-focus','true',{timeout:60000})
 console.log('[clean-screen] focus ready')
 await expect(page.getByRole('button',{name:/LIVE TEST/})).toHaveCount(0)
 const canvas=root.locator(':scope > canvas')
 await expect(canvas).toBeVisible()
 const assertCanvasFillsWorld=async()=>{await expect.poll(()=>root.evaluate(el=>{
   const c=el.querySelector(':scope > canvas')
   if(!c)return false
   const a=el.getBoundingClientRect(),b=c.getBoundingClientRect()
   return Math.abs(a.width-b.width)<=1&&Math.abs(a.height-b.height)<=1&&Math.abs(a.left-b.left)<=1&&Math.abs(a.top-b.top)<=1
 })).toBe(true)}
 await assertCanvasFillsWorld()
 await page.setViewportSize({width:550,height:375})
 await assertCanvasFillsWorld()
 await page.setViewportSize({width:375,height:550})
 await assertCanvasFillsWorld()

 const optional=root.locator('[data-streetverse-optional-diagnostics]')
 expect(await optional.count()).toBeGreaterThanOrEqual(25)
 await expect(root.locator('[data-streetverse-optional-diagnostics]:visible')).toHaveCount(0)
 const joystick=root.getByLabel('StreetVerse analog joystick',{exact:true})
 await expect(joystick).toBeVisible()
 // Safari physical report: native selection handles and copy menu appeared during gameplay.
 await expect(root).toHaveCSS('user-select','none')
 await expect(joystick).toHaveCSS('user-select','none')
 await expect(joystick).toHaveCSS('touch-action','none')
 await expect(canvas).toHaveCSS('touch-action','none')
 await expect(root.getByRole('button',{name:'Open StreetVerse quick menu'})).toHaveCSS('user-select','none')
 // Keep actual editing controls selectable; temporary fixture checks scoped CSS only.
 const editableStyle=await root.evaluate(el=>{
   const field=document.createElement('textarea')
   el.appendChild(field)
   const style=getComputedStyle(field).userSelect
   field.remove()
   return style
 })
 expect(editableStyle).toBe('text')

 await expect.poll(()=>joystick.evaluate(el=>{const r=el.getBoundingClientRect();const hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return !!hit&&(hit===el||el.contains(hit))})).toBe(true)
 for(const name of ['Open StreetVerse quick menu','Exit StreetVerse' ]){
   console.log('[clean-screen] checking '+name)
   const control=root.getByRole('button',{name,exact:true})
   await expect(control).toBeVisible()
   await expect.poll(()=>control.evaluate(el=>{
     const r=el.getBoundingClientRect()
     const hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)
     return hit&&(hit===el||el.contains(hit)) ? 'reachable' : JSON.stringify({target:el.outerHTML.slice(0,400),rect:{x:r.x,y:r.y,width:r.width,height:r.height},blockers:document.elementsFromPoint(r.x+r.width/2,r.y+r.height/2).slice(0,8).map(node=>({tag:node.tagName,id:node.id,label:node.getAttribute('aria-label'),className:node.getAttribute('class'),zIndex:getComputedStyle(node).zIndex,position:getComputedStyle(node).position,markup:node.outerHTML.slice(0,600),ancestors:Array.from((function*(){let p=node.parentElement;while(p){yield p;p=p.parentElement}})()).slice(0,6).map(p=>({tag:p.tagName,id:p.id,className:p.getAttribute('class'),style:p.getAttribute('style')?.slice(0,400),zIndex:getComputedStyle(p).zIndex,position:getComputedStyle(p).position}))}))})
   }),{message:name+' must receive input without an overlapping launcher'}).toBe('reachable')
 }
 console.log('[clean-screen] controls reachable; screenshot')
 await page.screenshot({path:'test-results/streetverse-clean-portrait.png'})
 const phone=root.getByRole('menuitem',{name:'Open Holo FON',exact:true})
 await expect(phone).toBeHidden()
 await expect(root.getByRole('button',{name:'Open Holo FON',exact:true})).toHaveCount(0)
 console.log('[clean-screen] opening quick menu')
 await root.getByRole('button',{name:'Open StreetVerse quick menu'}).click({timeout:10000})
 await expect(phone).toBeVisible()
 await phone.click({trial:true,timeout:10000})
 console.log('[clean-screen] restoring full HUD')
 await root.getByRole('menuitem',{name:/SHOW FULL HUD/}).click({timeout:10000})
 await expect(root).toHaveAttribute('data-hud-focus','false')
 await expect(root.locator('[data-streetverse-optional-diagnostics][hidden]')).toHaveCount(0)
 await expect(page.getByRole('button',{name:/LIVE TEST/})).toHaveCount(0)
 const exit=root.getByRole('button',{name:'Exit StreetVerse',exact:true})
 await expect(exit).toBeVisible()
 await expect.poll(()=>exit.evaluate(el=>{const r=el.getBoundingClientRect();const hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return r.width>=44&&r.height>=44&&!!hit&&(hit===el||el.contains(hit))}),{message:'Full HUD Exit must remain reachable'}).toBe(true)
 await exit.click({timeout:10000})
 await expect(root).toHaveCount(0,{timeout:15000})
})

// The acceptance event prepares the vehicle fixture only; real touch exits the car.
// Separate orientations so a slow software-rendered runner cannot consume the
// entire four-configuration budget before the final case. All checks remain required.
for(const viewport of [{width:390,height:844},{width:844,height:390}]){
 test('vehicle Exit reachable '+viewport.width+'x'+viewport.height+' for both hands',async({page},testInfo)=>{
  test.setTimeout(180000)
  page.setDefaultTimeout(20000)
  await page.setViewportSize(viewport)
  await page.goto('/streetverse?core=1&bj=v15')
  const root=page.locator('[data-streetverse-world-root]')
  await expect(root.locator(':scope > canvas')).toBeVisible({timeout:60000})
  for(const hand of ['LEFT','RIGHT']){
   const label=hand+' '+viewport.width+'x'+viewport.height
   const started=Date.now()
   console.log('[vehicle-exit] '+label+' begin')
   await root.getByRole('button',{name:'Open StreetVerse quick menu'}).click()
   await root.getByRole('menuitem',{name:new RegExp(hand+' HAND')}).click()
   await expect(root).toHaveAttribute('data-control-side',hand.toLowerCase())
   await page.evaluate(()=>window.dispatchEvent(new Event('tryamm:streetverse-acceptance-enter-vehicle')))
   const exit=root.locator('[data-streetverse-vehicle-exit="true"]')
   await expect(exit).toBeVisible({timeout:20000})
   await expect(root.getByRole('button',{name:'Travel to Taylor Street UIC Medical District'})).toHaveCount(0)
   console.log('[vehicle-exit] '+label+' entered; shortcut absent')
   await expect.poll(()=>exit.evaluate(el=>{
    const r=el.getBoundingClientRect()
    const points=[[.5,.5],[.25,.5],[.75,.5],[.5,.25],[.5,.75]]
    return points.map(([x,y])=>{
     const px=r.left+r.width*x,py=r.top+r.height*y
     const hit=document.elementFromPoint(px,py)
     return hit&&(hit===el||el.contains(hit))?'reachable':JSON.stringify({x:px,y:py,blockers:document.elementsFromPoint(px,py).slice(0,5).map(n=>({tag:n.tagName,label:n.getAttribute('aria-label'),id:n.id,z:getComputedStyle(n).zIndex,pointer:getComputedStyle(n).pointerEvents}))})
    })
   }),{timeout:25000,message:'Vehicle Exit hit test '+label}).toEqual(Array(5).fill('reachable'))
   console.log('[vehicle-exit] '+label+' five points reachable')
   if(testInfo.project.use.hasTouch)await exit.tap({timeout:20000})
   else await exit.click({timeout:20000})
   await expect(exit).toHaveCount(0,{timeout:20000})
   await expect(root.locator('[data-streetverse-travel="true"]')).toHaveCount(1)
   console.log('[vehicle-exit] '+label+' exited; shortcut restored; runner elapsed '+(Date.now()-started)+'ms')
  }
 })
}

test('one-handed elevator, fare gate, underground transfer and passenger mission',async({page})=>{
 test.setTimeout(150000)
 await page.setViewportSize({width:390,height:744})
 await page.goto('/streetverse?core=1&bj=v15')
 const root=page.locator('[data-streetverse-world-root]')
 await expect(root).toBeVisible({timeout:60000})
 await root.getByRole('button',{name:'Open StreetVerse quick menu'}).click()
 await root.getByRole('button',{name:'L trains · Transfers'}).click()
 const rail=page.getByRole('dialog',{name:'Chicago rail simulation'})
 const press=async(name:RegExp)=>rail.getByRole('button',{name}).click({timeout:15000})
 await press(/Take the elevator/)
 await press(/Concourse/)
 await press(/Open wide gate/)
 await press(/Transfer · BLUE/)
 await press(/Elevator to subway/)
 await press(/Subway ↓ BLUE/)
 await expect(rail.getByText('BLUE LINE · Subway')).toBeVisible()
 await press(/Ride to UIC-HALSTED/)
 await press(/Move away and alert/)
 await expect(rail.getByRole('status')).toContainText('alerted')
 await press(/Depart · UIC/)
 await press(/Step onto platform/)
 await expect(rail.getByRole('heading',{name:'UIC-HALSTED'})).toBeVisible()
 await press(/Leave station/)
 await press(/Return to street/)
 await expect(rail).toHaveCount(0)
 await expect(root.locator('[aria-label="StreetVerse analog joystick"]')).toBeVisible()
})
