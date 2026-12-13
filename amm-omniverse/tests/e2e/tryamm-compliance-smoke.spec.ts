import {test,expect} from '@playwright/test'
test('legal center loads and all critical legal profiles remain review only',async({page},testInfo)=>{
 test.setTimeout(90000)
 await page.goto('/compliance',{waitUntil:'domcontentloaded'})
 const dialog=page.getByRole('dialog',{name:'TRYAMM compliance and AI law department'})
 await expect(dialog).toBeVisible({timeout:30000})
 await expect(dialog.getByRole('status')).toContainText('RELEASE BLOCKED')
 await dialog.getByRole('button',{name:'10/10 evidence review'}).click()
 const profile=dialog.getByLabel('Product review profile')
 await expect(profile.locator('option')).toHaveCount(32)
 for(const [value,label] of [['patent','Invention disclosure and human inventorship review'],['probate','Will, trust and estate document inventory'],['copyright','Human authorship and AI contribution review'],['reparations','Historical evidence and provenance review'],['un-human-rights','Instrument legal status and state applicability review']]){
  await profile.selectOption(value)
  await expect(dialog.getByText(label,{exact:true})).toBeVisible()
  await expect(dialog.getByText('Evidence not loaded — independent review required').first()).toBeVisible()
 }
 await dialog.getByRole('button',{name:'Departments'}).click()
 await expect(dialog.getByRole('heading',{name:'International Human Rights and Reparatory Justice'})).toBeVisible()
 await dialog.getByRole('button',{name:'AI automation'}).click()
 await expect(dialog.getByText(/Do not enter confidential inventions/)).toBeVisible()
 await page.screenshot({path:testInfo.outputPath('legal-center-smoke.png')})
 await dialog.getByRole('button',{name:'Close',exact:true}).click()
 await expect(page).toHaveURL(/\/$/)
})
