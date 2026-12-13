import {test,expect} from '@playwright/test'
test('founder meeting requires all reports and source references',async({page})=>{
 await page.goto('/quantum-crew')
 await expect(page.getByRole('heading',{name:'Quantum Crew Meeting'})).toBeVisible()
 await page.getByLabel('Meeting objective').fill('Synthetic weekly review')
 await page.getByRole('button',{name:'Review meeting'}).click()
 await expect(page.getByRole('heading',{name:'Disposition: WAIT'})).toBeVisible()
 for(const role of ['Researcher','Email Reviewer','Strategist','Editor']){
  const tile=page.getByRole('group',{name:role,exact:true})
  await tile.getByLabel('Supplied report').fill('Synthetic report')
  await tile.getByLabel('Source references (one per line)').fill('fixture:1')
  await tile.getByLabel('Review position').selectOption('support')
 }
 await page.getByRole('button',{name:'Review meeting'}).click()
 await expect(page.getByRole('heading',{name:'Disposition: REVIEW_READY'})).toBeVisible()
 await expect(page.getByText('Human review required. No execution or trade authorized.')).toBeVisible()
})
test('market skeptic blocks review readiness',async({page})=>{
 await page.goto('/quantum-crew')
 await page.getByLabel('Meeting team').selectOption('market')
 await page.getByLabel('Meeting objective').fill('Synthetic market review')
 for(const role of ['Market Data','News','Strategy','Risk','Skeptic','Editor']){
  const tile=page.getByRole('group',{name:role,exact:true})
  await tile.getByLabel('Supplied report').fill('Synthetic report')
  await tile.getByLabel('Source references (one per line)').fill('fixture:1')
  await tile.getByLabel('Review position').selectOption(role==='Skeptic'?'challenge':'support')
 }
 await page.getByRole('button',{name:'Review meeting'}).click()
 await expect(page.getByRole('heading',{name:'Disposition: WAIT'})).toBeVisible()
})
