import {test,expect} from '@playwright/test'
test.use({viewport:{width:390,height:844},hasTouch:true,serviceWorkers:'block'})
for(const [id,clips] of [['bj-stubbs',8],['jacobie-stubbs',12],['lateasia-monroe',7]] as const){
 test('mount recovered '+id,async({page})=>{
  test.setTimeout(65000)
  await page.addInitScript(()=>{
   for(const event of ['bj-visible-version','recovered-playable-mounted']){
    window.addEventListener('tryamm:streetverse-'+event,e=>{
     const d=(e as CustomEvent).detail
     if(d.characterId)document.documentElement.dataset[d.characterId.split('-')[0]]=JSON.stringify(d)
    })
   }
  })
  await page.goto('/streetverse?core=1&'+(id==='bj-stubbs'?'bj=v15':'character='+id))
  const attr='data-'+id.split('-')[0]
  const root=page.locator('html')
  await expect(root).toHaveAttribute(attr,/characterId/,{timeout:45000})
  const data=JSON.parse((await root.getAttribute(attr))!)
  expect(data.animationCount??data.clipCount).toBeGreaterThanOrEqual(clips)
  if(id==='bj-stubbs'){
    expect(data.skinnedMeshCount).toBeGreaterThan(0)
    expect(data.sourceUrl).toContain('BJ_Stubbs_REAL_SUIT_RIGGED_V15.glb')
  }
  else expect(data.textureVerified).toBe(true)
  await page.screenshot({path:test.info().outputPath(id+'.png')})
 })
}
