import {test,expect} from '@playwright/test'

test.use({
  userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 16_7_16 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.6.2 Mobile/15E148 Safari/604.1',
  viewport:{width:375,height:667},
  deviceScaleFactor:2,
  isMobile:true,
  hasTouch:true,
})

test('owned BJ model mounts in iPhone-sized Circle Park', async ({ page }, testInfo) => {
  test.setTimeout(120_000)
  type MountedHero = { characterId: string; assetId: string; actual3DModelMounted: boolean }
  type ProofWindow = Window & { __bjOwnedAssetProof: MountedHero[] }
  await page.addInitScript(() => {
    const proof: MountedHero[] = []
    Object.defineProperty(window, '__bjOwnedAssetProof', { value: proof })
    window.addEventListener('tryamm:streetverse-bj-hero-mounted', event => {
      proof.push((event as CustomEvent<MountedHero>).detail)
    })
  })
  await page.goto('/streetverse', { waitUntil: 'domcontentloaded', timeout: 45_000 })
  await expect(page.locator('canvas').first()).toBeVisible({ timeout: 30_000 })
  await page.waitForFunction(() => (window as unknown as ProofWindow).__bjOwnedAssetProof.some(hero =>
    hero.characterId === 'bj-stubbs' && hero.actual3DModelMounted === true &&
    ['streetverse-bj-stubbs-v15', 'streetverse-bj-stubbs-meshy-v6'].includes(hero.assetId)
  ), null, { timeout: 80_000 })
  await expect(page.locator('[data-streetverse-world-root]')).toHaveAttribute('data-bj-load-state', /^(ready|fallback)$/)
  const results = await page.evaluate(() => (window as unknown as ProofWindow).__bjOwnedAssetProof)
  await testInfo.attach('mounted-bj.json', { body: JSON.stringify(results), contentType: 'application/json' })
  await page.screenshot({ path: testInfo.outputPath('streetverse-bj-owned-glb-active-iphone.png'), fullPage: false })
})
