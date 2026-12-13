import {test,expect} from '@playwright/test'
test('Business OS imports engineering evidence locally and rejects invalid reports',async({page})=>{
 test.setTimeout(90000)
 await page.goto('/business-os')
 const panel=page.getByRole('region',{name:'Quantum Engineering Evidence'})
 await expect(panel).toBeVisible({timeout:30000})
 const file=panel.getByLabel('Engineering evidence JSON')
 const fixture={schema:'tryamm.engineering-evidence.v1',repository:'jgoldie1/Amm-project-',revision:'a'.repeat(40),event:'pull_request',generatedAt:'2026-12-13T12:00:00Z',workflows:[{workflowId:1,runId:12,name:'Synthetic check',status:'completed',conclusion:'success',sourceUrl:'javascript:alert(1)'}]}
 await file.setInputFiles({name:'evidence.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(fixture))})
 await expect(panel.getByRole('status')).toHaveText('1 of 1 listed workflows passed')
 await expect(panel.getByText('Source authenticity unverified. Human review required before external use.')).toBeVisible()
 await panel.getByText('Workflow source references',{exact:true}).click()
 await expect(panel.getByRole('link',{name:'Synthetic check'})).toHaveAttribute('href','https://github.com/jgoldie1/Amm-project-/actions/runs/12')
 await panel.getByRole('button',{name:'Clear imported evidence'}).click()
 await expect(panel.getByRole('status')).toHaveCount(0)
 await file.setInputFiles({name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{}')})
 await expect(panel.getByRole('alert')).toBeVisible()
})
