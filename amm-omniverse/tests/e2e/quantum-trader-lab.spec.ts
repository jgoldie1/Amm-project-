import {test,expect} from '@playwright/test'
import {readFile} from 'node:fs/promises'
test('paper robot lab runs fictional scenarios, resets results and exports evidence',async({page})=>{
 await page.goto('/omniexchange')
 const lab=page.getByRole('region',{name:'Quantum Trading Laboratory'})
 await expect(lab).toHaveCount(0)
 await page.getByRole('checkbox',{name:/I understand this is education only/}).check()
 await expect(lab).toBeVisible()
 await lab.getByRole('button',{name:'RUN PAPER ROBOT',exact:true}).click()
 await expect(lab.getByRole('status')).toContainText('No orders sent')
 await expect(lab.getByText('Robot ending cash:',{exact:false})).toBeVisible()
 await lab.getByRole('combobox',{name:'Fictional scenario'}).selectOption('gap-loss')
 await expect(lab.getByRole('button',{name:'DOWNLOAD PAPER REPORT'})).toHaveCount(0)
 await lab.getByRole('button',{name:'RUN PAPER ROBOT',exact:true}).click()
 const pending=page.waitForEvent('download')
 await lab.getByRole('button',{name:'DOWNLOAD PAPER REPORT',exact:true}).click()
 const file=await pending
 expect(file.suggestedFilename()).toBe('OmniExchange-fictional-strategy-report.json')
 const path=await file.path();expect(path).not.toBeNull()
 expect(JSON.parse(await readFile(path!,'utf8'))).toMatchObject({scenario:'gap-loss',synthetic:true,paperOnly:true,realMoney:false})
 await lab.getByRole('button',{name:'CLEAR RESULTS',exact:true}).click()
 await expect(lab.getByRole('button',{name:'DOWNLOAD PAPER REPORT'})).toHaveCount(0)
})
