import { test, expect } from '@playwright/test'

for (const [guide,width] of [['ARIA',375],['NOVA',820]] as const) {
  test(guide+' can ask HoloGPT and return to the hologram',async ({page})=>{
    await page.setViewportSize({width,height:760})
    const questions:string[]=[]
    await page.route('**/api/**',route=>{
      if(new URL(route.request().url()).pathname==='/api/ai/answer'){
        questions.push(route.request().postDataJSON().question)
      }
      return route.fulfill({json:{ok:true,answer:'Guide test reply'}})
    })
    await page.goto('/holohuman.html?mode=holographic&guide='+guide.toLowerCase())
    await page.getByText('Ask HoloGPT with '+guide).click()
    expect(questions).toHaveLength(0)
    await page.getByLabel('Message HoloGPT').fill('Explain a business plan')
    await page.getByText('SEND',{exact:true}).click()
    await expect(page.getByText('Guide test reply')).toBeVisible()
    expect(questions).toHaveLength(1)
    expect(questions[0]).toContain(guide)
    await page.getByLabel('Close HoloGPT').click()
    await expect(page.getByRole('dialog',{name:'HoloGPT'})).toHaveCount(0)
    await expect(page.locator('[data-appearance=Holographic]')).toBeVisible()
  })
}
