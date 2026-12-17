import {test,expect} from '@playwright/test'
test.use({viewport:{width:390,height:844},hasTouch:true,serviceWorkers:'block'})
test('BJ defaults to suit, remembers tee and can return to suit',async({page})=>{
 test.setTimeout(150000)
 await page.addInitScript(()=>{
  window.addEventListener('tryamm:streetverse-bj-visible-version',e=>{
   document.documentElement.dataset.bjSource=(e as CustomEvent).detail.sourceUrl
  })
 })
 const verify=async(pattern:RegExp)=>{
  await expect(page.locator('html')).toHaveAttribute('data-bj-source',pattern,{timeout:40000})
  await expect(page.locator('[data-streetverse-world-root]')).toHaveAttribute('data-bj-active-version','V15',{timeout:10000})
 }
 const change=async(name:RegExp)=>{
  await page.getByRole('button',{name:'Open StreetVerse quick menu'}).tap()
  await page.getByRole('menuitem',{name}).tap()
 }
 await page.goto('/streetverse?core=1&bj=v15')
 await verify(/REAL_SUIT_RIGGED/)
 await change(/WEAR T-SHIRT/)
 await verify(/Purple_Shirt_Restore/)
 await page.reload()
 await verify(/Purple_Shirt_Restore/)
 await change(/WEAR BLACK SUIT/)
 await verify(/REAL_SUIT_RIGGED/)
})
