import {expect, test} from '@playwright/test'

test.use({serviceWorkers:'block'})

for (const [city, name] of [['chicago','Chicago'],['tampa','Tampa'],['detroit','Detroit']]) {
  test(`Super VQuantum district acceptance: ${city}`, async ({page}) => {
    await page.goto('/streetverse-global-builder.html')
    const load = page.getByRole('button', {name:'Load district'})
    const walk = page.getByRole('button', {name:'Walk forward'})
    const status = page.getByRole('status')
    const inspect = page.locator('#inspect')
    await page.getByLabel('City', {exact:true}).selectOption(city)
    await load.focus()
    await load.press('Enter')
    await expect(status).toContainText(`${name} loaded`, {timeout:20_000})
    await expect(page.locator('#viewport canvas')).toBeVisible()
    await expect(inspect).toContainText('19 meshes')
    await walk.focus()
    await walk.press('Enter')
    await expect(inspect).toContainText('z=-2.0')
    await page.getByRole('button', {name:'Turn right'}).click()
    for (let step=0; step<20; step++) {
      await walk.click()
      if ((await status.textContent())?.includes('Movement blocked')) break
    }
    await expect(status).toContainText('Movement blocked by district boundary or building')
    await expect(inspect).toContainText('x=15.6 z=-17.6')
    await page.getByRole('button', {name:'Return to spawn'}).click()
    await expect(inspect).toContainText('x=0.0 z=0.0')
    await page.getByRole('button', {name:'Inspect overhead'}).click()
    await expect(inspect).toContainText('Overhead')
  })
}
