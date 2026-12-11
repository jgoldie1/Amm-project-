import {expect, test} from '@playwright/test'

test.use({serviceWorkers:'block'})

for (const [city, name] of [['chicago','Chicago'],['tampa','Tampa'],['detroit','Detroit'],['cleburne','Cleburne']]) {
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

test('immersive viewport keeps the latest generated district when requests overlap', async ({page}) => {
  await page.route('**/chicago/manifest.json', async route => {
    await page.waitForResponse(response => response.url().endsWith('/tampa/manifest.json'))
    await route.continue().catch(() => {})
  })
  await page.goto('/xr')
  const load = page.getByRole('button', {name:'LOAD BUILDER DISTRICT INTO WORLD'})
  const chicagoRequested = page.waitForRequest('**/chicago/manifest.json')
  await load.click()
  await chicagoRequested
  await page.getByLabel('Generated district city').selectOption('tampa')
  await load.click()
  await expect(page.getByRole('status').filter({hasText:'synthetic district attached'}))
    .toContainText('Tampa synthetic district attached', {timeout:20_000})
})
