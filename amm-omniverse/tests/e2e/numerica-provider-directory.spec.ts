import {test,expect} from '@playwright/test'
test('NuMerica provider directory displays prospective suppliers and navigates safely',async({page})=>{
 await page.goto('/numerica-providers.html')
 await expect(page.getByRole('heading',{name:'Technology & service providers'})).toBeVisible()
 await expect(page.getByText('Not approved for resale',{exact:true})).toHaveCount(8)
 await expect(page.locator('a[href^="https://"]')).toHaveCount(8)
 await expect(page.locator('form,input,script')).toHaveCount(0)
 await page.getByRole('link',{name:'Partner readiness',exact:true}).click()
 await expect(page).toHaveURL(/#readiness$/)
 await expect(page.getByRole('heading',{name:'Partner readiness checklist'})).toBeVisible()
 await expect(page.getByRole('link',{name:'Return to NuMerica'})).toHaveAttribute('href','/')
})
test('homepage exposes provider marketplace',async({page})=>{
 await page.goto('/')
 const link=page.getByRole('link',{name:'TECHNOLOGY PROVIDERS',exact:true})
 await expect(link).toHaveAttribute('href','/numerica-providers.html')
 await link.click()
 await expect(page.getByRole('heading',{name:'Technology & service providers'})).toBeVisible()
})
