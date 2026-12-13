import {test,expect} from '@playwright/test';
test('iPhone WebKit clean game and unobstructed controls across orientations',async({page},testInfo)=>{
 const errors:string[]=[];
 page.on('pageerror',error=>errors.push(error.message));
 await page.addInitScript(()=>{try{localStorage.setItem('tryamm:streetverse-control-mode','one-hand');}catch{}});
 await page.goto('/streetverse',{waitUntil:'domcontentloaded'});
 const root=page.locator('[data-streetverse-world-root]');
 const canvas=root.locator('canvas').first();
 const joystick=page.getByLabel('StreetVerse analog joystick');
 const menu=page.getByRole('button',{name:'Open StreetVerse quick menu'});
 await expect(canvas).toBeVisible({timeout:30000});
 await expect(root).toHaveAttribute('data-hud-focus','true');
 await expect(page.getByRole('button',{name:/LIVE TEST/})).toHaveCount(0);
 for(const viewport of [{width:390,height:844},{width:844,height:390},{width:390,height:844}]){
  await page.setViewportSize(viewport);
  await expect.poll(async()=>{
   const [a,b]=await Promise.all([root.boundingBox(),canvas.boundingBox()]);
   return !!a&&!!b&&Math.abs(a.width-b.width)<=3&&Math.abs(a.height-b.height)<=3&&Math.abs(a.x-b.x)<=3&&Math.abs(a.y-b.y)<=3&&a.width>=viewport.width*.95&&a.height>=viewport.height*.85;
  }).toBe(true);
  await expect(joystick).toBeVisible();
  await joystick.tap({trial:true});
  await menu.tap();
  await page.getByRole('menuitem',{name:/RIGHT HAND/}).tap();
  await expect(root).toHaveAttribute('data-control-side','right');
  await joystick.tap({trial:true});
  await menu.tap();
  await page.getByRole('menuitem',{name:/LEFT HAND/}).tap();
  await expect(root).toHaveAttribute('data-control-side','left');
  await joystick.tap({trial:true});
  await page.screenshot({path:testInfo.outputPath('webkit-'+viewport.width+'x'+viewport.height+'-'+Date.now()+'.png')});
 }
 expect(errors).toEqual([]);
});
