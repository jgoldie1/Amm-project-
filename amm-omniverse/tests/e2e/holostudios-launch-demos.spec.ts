import {test,expect} from '@playwright/test'
import {readFileSync} from 'node:fs'
const demos=JSON.parse(readFileSync(new URL('../../src/data/filmLaunchDemos.json',import.meta.url),'utf8')) as {id:string;title:string;durationSeconds:number;shots:{seconds:number;description:string}[]}[]

test.use({serviceWorkers:'block'})
test('two launch templates contain exactly 30 seconds of ordered shots',()=>{
  expect(demos).toHaveLength(2)
  for(const d of demos){
    expect(d.shots).toHaveLength(6)
    expect(d.shots.reduce((sum,s)=>sum+s.seconds,0)).toBe(30)
    expect(d.durationSeconds).toBe(30)
    expect(d.shots.every(s=>s.description.trim().length>0)).toBe(true)
  }
})
test('film planner loads a demo and hands off the brief without starting a render',async({page,baseURL})=>{
  if(!baseURL)throw Error('Missing browser test base URL')
  const origin=new URL(baseURL).origin
  await page.route('**/*',route=>{
    const u=new URL(route.request().url())
    return u.origin===origin&&['GET','HEAD'].includes(route.request().method())&&!u.pathname.startsWith('/api/')?route.continue():route.abort()
  })
  await page.goto('/')
  await page.getByRole('button',{name:'Open TRYAMM Reel and Omni Box studio'}).click()
  const studio=page.getByRole('dialog',{name:'TRYAMM Media Studio'})
  await studio.getByText('HOLOSTUDIOS • FILM PLANNER & PROMPT VAULT',{exact:true}).click()
  await studio.getByRole('button',{name:/Load TRYAMM — Build your business presence/}).click()
  await expect(studio.getByLabel('Film title',{exact:true})).toHaveValue('TRYAMM — Build your business presence')
  await expect(studio.getByLabel('Shot 6',{exact:true})).toHaveValue(/5 seconds/)
  await studio.getByRole('button',{name:'Use in creator studio'}).click()
  await expect(studio.getByPlaceholder('Describe the movie, scene, animation or holographic experience…')).toHaveValue(/TRYAMM — Build your business presence/)
  await expect(studio.getByText('Brief copied to the existing creator prompt. No render started.',{exact:true})).toBeVisible()
})
