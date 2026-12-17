import {test,expect} from '@playwright/test'
test.use({viewport:{width:390,height:844},serviceWorkers:'block'})
test('service dialogs shield game controls and reopen',async({page})=>{
  await page.goto('/legacy')
  const quick=page.locator('[aria-label="TRYAMM quick access"] button').first()
  await expect(quick).toBeVisible({timeout:15000})
  await quick.focus()
  for(const name of ['HoloGPT','HoloGPT','TRYAMM Connect']){
    await page.evaluate(n=>n==='HoloGPT'?(window as any).__showHoloGPT():(window as any).__showTryAMMConnect(),name)
    const dialog=page.getByRole('dialog',{name,exact:true})
    await expect(dialog).toBeVisible({timeout:15000})
    expect(await dialog.evaluate(el=>el.matches(':modal') && el.contains(document.elementFromPoint(24,24)))).toBe(true)
    if(name==='HoloGPT')await dialog.getByLabel('Close HoloGPT').click()
    else await page.keyboard.press('Escape')
    await expect(dialog).toHaveCount(0)
    await expect(quick).toBeFocused()
  }
})
