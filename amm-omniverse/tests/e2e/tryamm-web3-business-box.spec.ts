import {test,expect} from '@playwright/test'
test('Web3 package estimator separates known prices and custom quotes',async({page})=>{
 await page.goto('/tryamm-web3-business-box.html')
 await expect(page.getByRole('heading',{name:'Web3 Business-in-a-Box'})).toBeVisible()
 await page.getByLabel('Service package').selectOption('business')
 await expect(page.locator('#setup')).toHaveText('$499.00')
 await expect(page.locator('#monthly')).toHaveText('$49.00')
 await page.getByLabel('Include optional monthly support').uncheck()
 await expect(page.locator('#monthly')).toHaveText('$0.00')
 await page.getByLabel('Service package').selectOption('enterprise')
 await expect(page.locator('#quotes')).toContainText('Custom quotation required')
 await expect(page.locator('#review')).toContainText('0 of 7')
})
test('store links to business packages but shared kiosk hides download planner entry',async({page})=>{
 await page.goto('/numerica-store.html')
 await expect(page.getByRole('link',{name:'Web3 business packages'})).toBeVisible()
 await page.goto('/numerica-store.html?kiosk=1')
 await expect(page.locator('#web3-business-link')).toBeHidden()
})
