import {test,expect} from '@playwright/test'
// Prevent service-worker cache from bypassing the controlled scripture fixture.
test.use({serviceWorkers:'block'})
test('FaithVerse one-verse mode navigates validated source text and resets on chapter change',async({page})=>{
 test.setTimeout(90000)
 const requested:string[]=[]
 await page.route('https://bible-api.com/**',async route=>{
  const url=new URL(route.request().url()),reference=decodeURIComponent(url.pathname.slice(1))
  requested.push(reference)
  const chapter=reference==='Genesis 2'?2:1
  const verses=chapter===1?[{book_name:'Genesis',chapter,verse:1,text:'In the beginning God created the heaven and the earth.'},{book_name:'Genesis',chapter,verse:2,text:'And the earth was without form, and void; and darkness was upon the face of the deep.'}]:[{book_name:'Genesis',chapter,verse:1,text:'Thus the heavens and the earth were finished, and all the host of them.'}]
  await route.fulfill({json:{translation_id:'kjv',verses},headers:{'access-control-allow-origin':'*'}})
 })
 await page.goto('/faithverse',{waitUntil:'domcontentloaded'})
 const reader=page.locator('#reader')
 await expect(reader.getByRole('button',{name:'One verse at a time'})).toBeVisible({timeout:30000})
 expect(requested).toContain('Genesis 1')
 await reader.getByRole('button',{name:'One verse at a time'}).click()
 await expect(reader.getByRole('status')).toHaveText('Verse 1 · 1 of 2')
 await expect(reader.getByRole('button',{name:'Previous verse'})).toBeDisabled()
 await reader.getByRole('button',{name:'Next verse'}).click()
 await expect(reader.getByRole('status')).toHaveText('Verse 2 · 2 of 2')
 await expect(reader.getByRole('button',{name:'Next verse'})).toBeDisabled()
 await reader.getByRole('button',{name:'NEXT →',exact:true}).click()
 await expect(reader.getByRole('status')).toHaveText('Verse 1 · 1 of 1')
 expect(requested).toContain('Genesis 2')
 await reader.getByRole('button',{name:'Show full chapter'}).click()
 await expect(reader.getByText('Thus the heavens and the earth were finished, and all the host of them.',{exact:false})).toBeVisible()
})
