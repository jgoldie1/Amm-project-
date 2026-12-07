import {test,expect} from '@playwright/test';
import {writeFileSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
test('Soul Ascension 500 verified button activations',async({page},info)=>{
 test.setTimeout(240000);
 const records:{number:number;action:string;status:string;error?:string}[]=[];
 const errors:string[]=[];
 page.on('pageerror',e=>errors.push(e.message));
 const dir=info.outputPath('button-evidence');mkdirSync(dir,{recursive:true});
 async function step(action:string,run:()=>Promise<void>){
  const n=records.length+1;
  try{await run();records.push({number:n,action,status:'pass'});}
  catch(e){records.push({number:n,action,status:'fail',error:String(e).slice(0,500)});throw e;}
 }
 try{
  await page.goto('/soul-ascension-games.html');
  await expect(page.getByRole('heading',{name:'SOUL ASCENSION',exact:true})).toBeVisible();
  for(let cycle=0;cycle<50;cycle++){
   await step('Reset word rack',async()=>{await page.locator('#reset').click();await expect(page.locator('#word')).toHaveText('Select tiles')});
   for(const letter of ['S','T','A','R'])await step('Select '+letter,async()=>{await page.locator('#rack').getByRole('button',{name:letter,exact:true}).click();await expect(page.locator('#rack').getByRole('button',{name:letter,exact:true})).toBeDisabled()});
   await step('Score STAR',async()=>{await page.locator('#submit').click();await expect(page.locator('#word-status')).toHaveText('STAR · 4 practice points')});
   await step('Next history question',async()=>{await page.locator('#next').click();await expect(page.locator('#quiz-status')).toHaveText('Choose an answer.')});
   await step('Answer history question',async()=>{await page.locator('#choices button').first().click();await expect(page.locator('#quiz-status')).toContainText('practice points');await expect(page.locator('#choices button').first()).toBeDisabled()});
   await step('New memory round',async()=>{await page.locator('#new-memory').click();await expect(page.locator('#memory-status')).toHaveText('0 of 8 pairs · 0 attempts')});
   await step('Reveal memory card',async()=>{await page.locator('#memory button').first().click();await expect(page.locator('#memory button').first()).not.toHaveText('?');await expect(page.locator('#memory button').first()).toBeDisabled()});
  }
  expect(records.length).toBe(500);expect(errors).toEqual([]);
 }finally{
  const passed=records.filter(r=>r.status==='pass').length;
  const report={scope:'Soul Ascension practice page only',project:info.project.name,target:500,attempted:records.length,passed,failed:records.length-passed,notRun:500-records.length,pageErrors:errors,records,fullPlatformCertified:false};
  writeFileSync(join(dir,'report.json'),JSON.stringify(report,null,2));
  writeFileSync(join(dir,'report.csv'),'number,action,status\n'+records.map(r=>[r.number,JSON.stringify(r.action),r.status].join(',')).join('\n')+'\n');
  await page.screenshot({path:join(dir,'final-screen.png'),fullPage:true}).catch(()=>{});
 }
});
