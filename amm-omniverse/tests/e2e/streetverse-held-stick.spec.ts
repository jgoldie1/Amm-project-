import {test,expect} from '@playwright/test'

test.use({viewport:{width:390,height:844},hasTouch:true,serviceWorkers:'block'})
test('Chicago joystick keeps moving while held still and centers on release',async({page})=>{
  await page.goto('/streetverse?core=1')
  const stick=page.getByLabel('StreetVerse analog joystick',{exact:true})
  await expect(stick).toBeVisible({timeout:20000})
  const box=await stick.boundingBox()
  if(!box)throw Error('Missing joystick bounds')
  const knob=stick.locator('div').first()
  const offset=()=>knob.evaluate(el=>new DOMMatrix(getComputedStyle(el).transform).m42)
  await page.mouse.move(box.x+box.width/2,box.y+8)
  await page.mouse.down()
  await expect.poll(offset).toBeLessThan(-10)
  // Exceed the former 900ms inactivity limit plus two watchdog ticks.
  await page.waitForTimeout(1800)
  expect(await offset()).toBeLessThan(-10)
  await page.mouse.up()
  await expect.poll(offset).toBe(0)
})
