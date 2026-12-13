import { test, expect, type Page } from '@playwright/test';

test.use({
  userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 16_7_16 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.6.2 Mobile/15E148 Safari/604.1',
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
  launchOptions: {
    args: ['--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'],
  },
});

async function openStreetVerse(page: Page, diagnostics = false){
    // Keep browser/runtime failures visible in CI. A missing canvas must be diagnosed,
    // not hidden by longer waits or a weaker visual assertion.
    page.on('pageerror', error => console.error('[streetverse-pageerror]', error.message));
    page.on('console', message => {
      if (message.type() === 'error' || message.type() === 'warning') {
        console.error(`[streetverse-console-${message.type()}]`, message.text());
      }
    });
    page.on('requestfailed', request => console.error('[streetverse-requestfailed]', request.url(), request.failure()?.errorText || 'unknown'));
    await page.addInitScript(() => {
      try {
        Object.defineProperty(navigator, 'hardwareConcurrency', { configurable: true, get: () => 8 });
        Object.defineProperty(navigator, 'deviceMemory', { configurable: true, get: () => 8 });
        localStorage.setItem('tryamm:streetverse-control-mode','one-hand');
      } catch {}
    });

    await page.goto(diagnostics ? '/streetverse?diagnostics=1' : '/streetverse', { waitUntil: 'domcontentloaded', timeout: 45_000 });
    await expect(page.locator('#root')).toBeAttached();
    await expect(page.locator('#root')).not.toBeEmpty();

    const canvas = page.locator('canvas').first();
    await expect(canvas).toBeVisible({ timeout: 25_000 });
    const canvasBox = await canvas.boundingBox();
    expect(canvasBox?.width || 0).toBeGreaterThan(250);
    expect(canvasBox?.height || 0).toBeGreaterThan(250);

  await expect(page.getByLabel('StreetVerse analog joystick')).toBeVisible({timeout:20_000});
  await expect(page.getByRole('button',{name:'Open StreetVerse quick menu'})).toBeVisible({timeout:20_000});
}

test.describe('StreetVerse compact iPhone visual evidence', () => {
  test('Master panel returns touch access to LIVE TEST and joystick', async ({ page }) => {
    test.setTimeout(90_000);
    await openStreetVerse(page, true);
    const joystick = page.getByLabel('StreetVerse analog joystick');
    const quickMenu = page.getByRole('button', { name: 'Open StreetVerse quick menu' });
    await expect(joystick).toBeVisible({timeout:20000});
    await quickMenu.click();
    // Verify the real master-test panel lifecycle without forcing any click.
    const panel=page.getByRole('region',{name:'StreetVerse master system test panel'});
    const liveTest=page.getByRole('button',{name:/^📱 LIVE TEST$/});
    await expect(liveTest).toBeVisible();
    const openMaster=page.getByRole('menuitem',{name:/TEST ENTIRE STREETVERSE APP/});
    await openMaster.click();
    await expect(panel).toBeVisible();
    await expect(liveTest).toBeHidden();
    await expect(panel.getByRole('button',{name:/RESTART FULL APP TEST/})).toBeEnabled();
    const normalBox=await panel.boundingBox();
    expect(normalBox).not.toBeNull();
    await panel.getByRole('button',{name:'Maximize master test panel'}).click();
    await expect(panel.getByRole('button',{name:'Restore master test panel'})).toHaveAttribute('aria-pressed','true');
    const maxBox=await panel.boundingBox();
    expect(maxBox).not.toBeNull();
    expect(maxBox!.width).toBeGreaterThan(normalBox!.width);
    await panel.getByRole('button',{name:'Restore master test panel'}).click();
    await expect(panel.getByRole('button',{name:'Maximize master test panel'})).toHaveAttribute('aria-pressed','false');
    await panel.getByRole('button',{name:'Collapse master test panel'}).click();
    await expect(panel).toBeHidden();
    await expect(liveTest).toBeVisible();
    await liveTest.tap({trial:true,timeout:10000});
    await joystick.click({trial:true});
    await quickMenu.click();
    await openMaster.click();
    await expect(panel).toBeVisible();
    await expect(liveTest).toBeHidden();
    await panel.getByRole('button',{name:'Minimize master test and return to gameplay'}).click();
    await expect(panel).toBeHidden();
    await expect(liveTest).toBeVisible();
    await liveTest.tap({trial:true,timeout:10000});
    await joystick.click({trial:true});
  });

  test('Circle Park renders with one compact mobile control layer', async ({ page }, testInfo) => {
    test.setTimeout(90_000);
    await openStreetVerse(page);
    const joystick = page.getByLabel('StreetVerse analog joystick');
    await expect(joystick).toBeVisible({ timeout: 20_000 });

    const quickMenu = page.getByRole('button', { name: 'Open StreetVerse quick menu' });
    await expect(quickMenu).toBeVisible({ timeout: 20_000 });
    await expect(page.getByRole('button', { name: 'Open Holo FON' })).toBeVisible({ timeout: 20_000 });

    // Retired shell/proof controls must not cover the actual 3D world.
    await expect(page.locator('[data-streetverse-mobile-shell]')).toHaveCount(0);
    await expect(page.getByLabel('StreetVerse always visible joystick')).toHaveCount(0);
    await expect(page.getByRole('button', { name: '☰ TOOLS' })).toHaveCount(0);
    await expect(page.getByText('IPHONE FIRST JOURNEY', { exact: true })).toHaveCount(0);
    await expect(page.getByText('FAME • UNKNOWN', { exact: false })).toHaveCount(0);
    await expect(page.getByLabel('StreetVerse cognition gameplay proof')).toHaveCount(0);

    const mission = page.getByRole('button', { name: /Start or focus mission/i });
    await expect(mission).toBeVisible({ timeout: 20_000 });

    type Rect={x:number;y:number;width:number;height:number};
    const travel=page.getByRole('button',{name:'Travel to Taylor Street UIC Medical District'});
    const stores=page.locator('#sv-retail-open');
    const enterStore=page.locator('#sv-store-open');
    const world = page.locator('[data-streetverse-world-root]');
    await expect(world).toHaveAttribute('data-hud-focus', 'true');
    await expect(travel).toBeHidden();
    await expect(stores).toBeHidden();
    await expect(enterStore).toBeHidden();
    await quickMenu.click();
    await page.getByRole('menuitem', { name: /SHOW FULL HUD/ }).click();
    await expect(world).toHaveAttribute('data-hud-focus', 'false');
    await expect(travel).toBeVisible();
    await expect(stores).toBeVisible();
    await expect(enterStore).toBeVisible();
    const visibleCore=[joystick,quickMenu,page.getByRole('button',{name:'Open Holo FON'}),mission,travel,stores,enterStore];
    const boxes:Rect[]=[];
    for(const locator of visibleCore){
      const box=await locator.boundingBox();
      if(box)boxes.push(box);
    }
    const viewportArea=390*844;
    const summedControlArea=boxes.reduce((sum,box)=>sum+box.width*box.height,0);
    expect(summedControlArea/viewportArea).toBeLessThan(0.25);

    const overlaps=(a:Rect,b:Rect)=>
      Math.max(0,Math.min(a.x+a.width,b.x+b.width)-Math.max(a.x,b.x))*
      Math.max(0,Math.min(a.y+a.height,b.y+b.height)-Math.max(a.y,b.y));
    for(let i=0;i<boxes.length;i++)for(let j=i+1;j<boxes.length;j++){
      expect(overlaps(boxes[i],boxes[j])).toBeLessThan(1);
    }

    await page.waitForTimeout(2200);
    await page.screenshot({
      path:testInfo.outputPath('streetverse-circle-park-compact-iphone.png'),
      fullPage:false,
    });
    await joystick.screenshot({
      path:testInfo.outputPath('streetverse-single-analog-joystick.png'),
    });

    await quickMenu.click();
    const menu=page.getByRole('menu',{name:'StreetVerse quick navigation'});
    await expect(menu).toBeVisible();
    const bjView=page.getByRole('menuitem',{name:/BJ CLOSE-UP/});
    await expect(bjView).toBeVisible();
    await bjView.click();
    await page.waitForTimeout(1400);
    await page.screenshot({
      path:testInfo.outputPath('streetverse-bj-character-view.png'),
      fullPage:false,
    });
    await quickMenu.click();
    await expect(menu).toBeVisible();
    await expect(page.getByRole('menuitem',{name:/FAITHVERSE/})).toBeVisible();
    await expect(page.getByRole('menuitem',{name:/RIDE SHARE/})).toBeVisible();
    await expect(page.getByRole('menuitem',{name:/POCKET DIMENSION/})).toBeVisible();
    await expect(page.getByRole('menuitem',{name:/LEFT HAND/})).toBeVisible();

    const menuBox=await menu.boundingBox();
    expect(menuBox?.width||0).toBeLessThanOrEqual(210);
    expect(menuBox?.height||0).toBeLessThan(620);

    await menu.screenshot({path:testInfo.outputPath('streetverse-compact-quick-menu.png')});

    await quickMenu.click();
    // Switching hands must mirror the external shop launchers away from the joystick.
    await quickMenu.click();
    await page.getByRole('menuitem',{name:/RIGHT HAND/}).click();
    await expect(page.locator('[data-streetverse-world-root]')).toHaveAttribute('data-control-side','right');
    const rightJoystick=await joystick.boundingBox();
    for(const launcher of [stores,enterStore]){
      const box=await launcher.boundingBox();
      expect(box).not.toBeNull();
      expect(rightJoystick).not.toBeNull();
      expect(overlaps(box!,rightJoystick!)).toBe(0);
    }
    await quickMenu.click();
    await page.getByRole('menuitem',{name:/LEFT HAND/}).click();
  });

  test('Pocket Dimension preserves inventory selection and releases joystick on collapse', async ({ page }) => {
    test.setTimeout(90_000);
    await openStreetVerse(page);
    const joystick=page.getByLabel('StreetVerse analog joystick');
    const quickMenu=page.getByRole('button',{name:'Open StreetVerse quick menu'});
    // Exercise the actual Pocket Dimension controls and preserve selection across collapse.
    await quickMenu.click();
    await page.getByRole('menuitem',{name:/POCKET DIMENSION/}).click();
    const pocket=page.getByRole('region',{name:'StreetVerse Pocket Dimension'});
    await expect(pocket).toBeVisible();
    const assetSearch=pocket.getByRole('textbox',{name:'Search Pocket Dimension'});
    await assetSearch.fill('Reel Camera');
    await pocket.getByRole('button',{name:/Reel Camera/}).last().click();
    await expect(pocket.getByRole('region',{name:'Pocket Dimension item actions'})).toBeVisible();
    await pocket.getByRole('button',{name:'Maximize Pocket Dimension'}).click();
    await expect(pocket.getByRole('button',{name:'Restore Pocket Dimension'})).toHaveAttribute('aria-pressed','true');
    await pocket.getByRole('button',{name:'Restore Pocket Dimension'}).click();
    await pocket.getByRole('button',{name:'Collapse Pocket Dimension'}).click();
    await expect(pocket).toBeHidden();
    await joystick.click({trial:true});
    await page.getByRole('button',{name:'Expand Pocket Dimension'}).click();
    await expect(assetSearch).toHaveValue('Reel Camera');
    await expect(pocket.getByRole('region',{name:'Pocket Dimension item actions'})).toBeVisible();
    await pocket.getByRole('button',{name:'Close Pocket Dimension'}).click();
    await expect(pocket).toBeHidden();
  });

  test('Social, search and stream ticket panels remain usable after collapse', async ({ page }, testInfo) => {
    test.setTimeout(90_000);
    await openStreetVerse(page);
    const joystick=page.getByLabel('StreetVerse analog joystick');
    const quickMenu=page.getByRole('button',{name:'Open StreetVerse quick menu'});
    // Social shortcuts are intentionally collapsed by default on iPhone. Exercise the
    // real user path instead of requiring another always-visible control layer.
    await quickMenu.click();
    await page.getByRole('menuitem',{name:/SOCIAL \/ RP/}).click();
    const socialShortcut=page.getByRole('button',{name:'Open StreetVerse social panel'});
    const peopleShortcut=page.getByRole('button',{name:'Open StreetVerse people search'});
    const ticketShortcut=page.getByRole('button',{name:'Open StreetVerse stream tickets'});
    await expect(socialShortcut).toBeVisible();
    await expect(peopleShortcut).toBeVisible();
    await expect(ticketShortcut).toBeVisible();

    await socialShortcut.click();
    const socialPanel=page.getByRole('region',{name:'StreetVerse social panel'});
    await expect(socialPanel).toBeVisible();
    const socialBox=await socialPanel.boundingBox();
    expect(socialBox?.width||0).toBeLessThanOrEqual(374);
    expect(socialBox?.height||0).toBeLessThanOrEqual(390);
    expect((socialBox?.y||0)+(socialBox?.height||0)).toBeLessThanOrEqual(844);
    await socialPanel.getByRole('button',{name:'Maximize StreetVerse panel'}).click();
    await expect(socialPanel.getByRole('button',{name:'Restore StreetVerse panel'})).toHaveAttribute('aria-pressed','true');
    await socialPanel.getByRole('button',{name:'Restore StreetVerse panel'}).click();
    await socialPanel.getByRole('button',{name:'Collapse StreetVerse panel'}).click();
    await expect(socialPanel).toBeHidden();
    await joystick.click({trial:true});
    await page.getByRole('button',{name:'Expand StreetVerse panel'}).click();
    await expect(socialPanel).toBeVisible();
    await socialPanel.screenshot({path:testInfo.outputPath('streetverse-social-panel-iphone.png')});
    await page.getByRole('button',{name:'Close StreetVerse panel'}).click();

    await peopleShortcut.click();
    await expect(page.getByRole('region',{name:'StreetVerse people search panel'})).toBeVisible();
    await expect(page.getByRole('textbox',{name:'Search StreetVerse users and groups'})).toBeVisible();
    await page.getByRole('button',{name:'Close StreetVerse panel'}).click();

    await ticketShortcut.click();
    const ticketPanel=page.getByRole('region',{name:'StreetVerse stream ticket center'});
    await expect(ticketPanel).toBeVisible();
    await expect(page.getByText('No authoritative ticket records loaded. The panel will not invent approvals or access.')).toBeVisible();
    await ticketPanel.screenshot({path:testInfo.outputPath('streetverse-ticket-panel-iphone.png')});
  });

  test('World context collapse preserves the real vehicle exit action', async ({ page }, testInfo) => {
    test.setTimeout(90_000);
    await openStreetVerse(page);
    // Use the existing acceptance route to enter a real vehicle. Do not mock the prompt
    // or dispatch an artificial vehicle-controlled success event.
    await page.evaluate(() => window.dispatchEvent(new CustomEvent('tryamm:streetverse-acceptance-enter-vehicle')));
    const controls=page.getByRole('region',{name:'World interaction controls'});
    const exit=controls.getByRole('button',{name:/EXIT VEHICLE/});
    await expect(exit).toBeVisible({timeout:25_000});
    const collapse=controls.getByRole('button',{name:'Collapse world interaction'});
    await expect(collapse).toHaveAttribute('aria-expanded','true');
    await collapse.click();
    await expect(exit).toHaveCount(0);
    const expand=controls.getByRole('button',{name:'Expand world interaction'});
    await expect(expand).toHaveAttribute('aria-expanded','false');
    await expand.click();
    await expect(exit).toBeVisible();
    await expect(collapse).toHaveAttribute('aria-expanded','true');
    await page.evaluate(() => {
      document.documentElement.removeAttribute('data-regression-vehicle-exited');
      window.addEventListener('tryamm:streetverse-vehicle-controlled', (event) => {
        if ((event as CustomEvent<{entered?:boolean}>).detail?.entered===false) {
          document.documentElement.setAttribute('data-regression-vehicle-exited','true');
        }
      });
    });
    await exit.click();
    await expect(page.locator('html')).toHaveAttribute('data-regression-vehicle-exited','true',{timeout:20_000});
    await expect(exit).toHaveCount(0);
    await page.getByLabel('StreetVerse analog joystick').click({trial:true});
    await page.screenshot({path:testInfo.outputPath('streetverse-world-context-exit-regression.png')});
  });

});
