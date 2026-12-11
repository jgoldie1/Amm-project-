import {test,expect} from '@playwright/test'
test('iPhone-sized StreetVerse starts with optional HUD hidden and movement reachable',async({page})=>{
 await page.setViewportSize({width:375,height:550})
 await page.goto('/streetverse?core=1&bj=v15')
 const root=page.locator('[data-streetverse-world-root]')
 await expect(root).toHaveAttribute('data-hud-focus','true',{timeout:60000})
 const optional=root.locator('[data-streetverse-optional-diagnostics]')
 expect(await optional.count()).toBeGreaterThanOrEqual(25)
 await expect(root.locator('[data-streetverse-optional-diagnostics]:visible')).toHaveCount(0)
 const joystick=root.getByLabel('StreetVerse analog joystick',{exact:true})
 await expect(joystick).toBeVisible()
 await expect.poll(()=>joystick.evaluate(el=>{const r=el.getBoundingClientRect();const hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return !!hit&&(hit===el||el.contains(hit))})).toBe(true)
 for(const name of ['Open StreetVerse quick menu','Exit StreetVerse','Open Holo FON']){
   const control=root.getByRole('button',{name,exact:true})
   await expect(control).toBeVisible()
   await expect.poll(()=>control.evaluate(el=>{
     const r=el.getBoundingClientRect()
     const hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)
     return hit&&(hit===el||el.contains(hit)) ? 'reachable' : JSON.stringify({target:el.outerHTML.slice(0,400),rect:{x:r.x,y:r.y,width:r.width,height:r.height},blockers:document.elementsFromPoint(r.x+r.width/2,r.y+r.height/2).slice(0,8).map(node=>({tag:node.tagName,id:node.id,label:node.getAttribute('aria-label'),className:node.getAttribute('class'),zIndex:getComputedStyle(node).zIndex,position:getComputedStyle(node).position,markup:node.outerHTML.slice(0,600),ancestors:Array.from((function*(){let p=node.parentElement;while(p){yield p;p=p.parentElement}})()).slice(0,6).map(p=>({tag:p.tagName,id:p.id,className:p.getAttribute('class'),style:p.getAttribute('style')?.slice(0,400),zIndex:getComputedStyle(p).zIndex,position:getComputedStyle(p).position}))}))})
   }),{message:name+' must receive input without an overlapping launcher'}).toBe('reachable')
 }
 await page.screenshot({path:'test-results/streetverse-clean-portrait.png'})
 await root.getByRole('button',{name:'Open StreetVerse quick menu'}).click()
 await root.getByRole('menuitem',{name:/SHOW FULL HUD/}).click()
 await expect(root).toHaveAttribute('data-hud-focus','false')
 await expect(root.locator('[data-streetverse-optional-diagnostics][hidden]')).toHaveCount(0)
})
