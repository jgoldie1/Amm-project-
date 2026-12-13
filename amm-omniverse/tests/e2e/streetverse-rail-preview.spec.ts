import {test,expect} from '@playwright/test';
test('opt-in synthetic Pink Line preview preserves mobile gameplay controls',async({page},testInfo)=>{
 test.setTimeout(90000);
 await page.setViewportSize({width:390,height:844});
 await page.goto('/streetverse?railPilot=1',{waitUntil:'domcontentloaded'});
 const pilot=page.locator('[data-rail-preview="synthetic-preview"]');
 await expect(pilot).toHaveCount(1,{timeout:30000});
 await expect(page.locator('canvas').first()).toBeVisible();
 await expect(page.getByRole('button',{name:/LIVE TEST/})).toHaveCount(0);
 await page.getByLabel('StreetVerse analog joystick').click({trial:true});
 await page.getByRole('button',{name:'Open StreetVerse quick menu'}).click({trial:true});
 await page.screenshot({path:testInfo.outputPath('pink-line-mobile-preview.png')});
 await page.goto('/streetverse',{waitUntil:'domcontentloaded'});
 await expect(page.getByLabel('StreetVerse analog joystick')).toBeVisible({timeout:30000});
 await expect(page.locator('[data-rail-preview]')).toHaveCount(0);
});
