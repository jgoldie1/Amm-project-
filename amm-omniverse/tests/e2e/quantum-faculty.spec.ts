import {test,expect} from '@playwright/test';
test('university lists shared digital faculty and retains human supervision requirements',async({page})=>{
 await page.goto('/all-american-university');
 const faculty=page.getByRole('region',{name:'Quantum digital faculty'});
 await expect(faculty).toBeVisible({timeout:30000});
 await expect(faculty.getByRole('heading',{name:'MIRIAM',exact:true})).toBeVisible();
 await expect(faculty.getByRole('heading',{name:'EZRA',exact:true})).toBeVisible();
 await expect(page.getByText('Digital tutor: NOVA, MIRIAM, EZRA',{exact:true})).toBeVisible();
 await expect(page.getByText('Digital tutor: ATLAS · Qualified human review/supervision required',{exact:true}).first()).toBeVisible();
 await expect(faculty.getByRole('link',{name:'Meet the campus instructors in StreetVerse'})).toHaveAttribute('href',/codequest=1/);
});
