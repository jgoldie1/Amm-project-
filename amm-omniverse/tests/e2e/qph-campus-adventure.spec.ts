import {test,expect} from '@playwright/test';
test('opt-in campus CodeQuest starts at the real welcome checkpoint and gates next lesson',async({page})=>{
 test.setTimeout(120000)
 await page.goto('/streetverse?core=1&character=jacobie&world=greenville&codequest=1')
 const q=page.getByRole('complementary',{name:'StreetVerse campus Hebrew coding adventure'})
 await expect(q).toBeVisible({timeout:60000})
 await expect(q.getByLabel('Campus checkpoint status')).toHaveText('Checkpoint reached',{timeout:60000})
 await q.getByRole('button',{name:'א',exact:true}).click()
 await expect(q.getByText('Academic Hall — learn shalom',{exact:true})).toBeVisible()
 await expect(q.getByRole('button',{name:'Peace',exact:true})).toBeDisabled()
 await q.getByRole('button',{name:/Campus CodeQuest/}).click()
 await expect(q.getByRole('button',{name:'Peace',exact:true})).toHaveCount(0)
 await expect(page.locator('[data-streetverse-world-root="true"]')).toBeVisible()
})
