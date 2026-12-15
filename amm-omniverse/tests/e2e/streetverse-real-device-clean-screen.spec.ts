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
 await expect.poll(()=>joystick.evaluate(el=>{const r=el.getBoundingClientRect();const hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return !!hit&&(hit===el||el.contains(hit))})).toBe(true)
 for(const name of ['Open StreetVerse quick menu','Exit StreetVerse','Open Holo FON']){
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
 console.log('[clean-screen] opening quick menu')
 await root.getByRole('button',{name:'Open StreetVerse quick menu'}).click({timeout:10000})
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

// Real coordinate click; the acceptance event only prepares the vehicle fixture.
test('vehicle Exit remains reachable in both orientations and handedness modes',async({page})=>{
 test.setTimeout(180000)
 await page.setViewportSize({width:390,height:844})
 await page.goto('/streetverse?core=1&bj=v15')
 const root=page.locator('[data-streetverse-world-root]')
 await expect(root.locator(':scope > canvas')).toBeVisible({timeout:60000})
 for(const viewport of [{width:390,height:844},{width:844,height:390}]){
  await page.setViewportSize(viewport)
  for(const hand of ['LEFT','RIGHT']){
   await root.getByRole('button',{name:'Open StreetVerse quick menu'}).click()
   await root.getByRole('menuitem',{name:new RegExp(hand+' HAND')}).click()
   await expect(root).toHaveAttribute('data-control-side',hand.toLowerCase())
   await page.evaluate(()=>window.dispatchEvent(new Event('tryamm:streetverse-acceptance-enter-vehicle')))
   const exit=root.locator('[data-streetverse-vehicle-exit="true"]')
   await expect(exit).toBeVisible({timeout:15000})
   await expect(root.getByRole('button',{name:'Travel to Taylor Street UIC Medical District'})).toHaveCount(0)
   await expect.poll(()=>exit.evaluate(el=>{
    const r=el.getBoundingClientRect()
    const points=[[.5,.5],[.25,.5],[.75,.5],[.5,.25],[.5,.75]]
    return points.map(([x,y])=>{
     const px=r.left+r.width*x,py=r.top+r.height*y
     const hit=document.elementFromPoint(px,py)
     return hit&&(hit===el||el.contains(hit))?'reachable':JSON.stringify({x:px,y:py,blockers:document.elementsFromPoint(px,py).slice(0,5).map(n=>({tag:n.tagName,label:n.getAttribute('aria-label'),id:n.id,z:getComputedStyle(n).zIndex,pointer:getComputedStyle(n).pointerEvents}))})
    })
   }),{message:'Vehicle Exit hit test '+hand+' '+viewport.width}).toEqual(Array(5).fill('reachable'))
   await exit.click()
   await expect(exit).toHaveCount(0,{timeout:15000})
   await expect(root.locator('[data-streetverse-travel="true"]')).toHaveCount(1)
  }
 }
})
