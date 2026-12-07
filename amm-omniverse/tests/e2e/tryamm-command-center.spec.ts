import {test,expect} from '@playwright/test';
test('homepage exposes reachable creation and testing command center',async({page})=>{
 await page.goto('/');
 const center=page.getByRole('region',{name:'TRYAMM creation and testing command center'});
 await expect(center).toBeVisible();
 const links=[['PLAY STREETVERSE','/streetverse?core=1'],['SOUL ASCENSION GAMES','/soul-ascension-games.html'],['HOLOLAB CREATION','/holo-lab'],['ANIYAH STUDIO','/aniyah-studio'],['GUARDIAN CENTER','/guardian'],['OMNI WORKSTATION','/workstation'],['OMNIBOX','/omni-box'],['LIVE CENTER','/live'],['REGRESSION EVIDENCE','https://github.com/jgoldie1/Amm-project-/pull/825/checks']];
 for(const [name,href] of links){
  const link=center.getByRole('link',{name,exact:true});
  await expect(link).toBeVisible();await expect(link).toHaveAttribute('href',href);
  const bounds=await link.boundingBox();expect(bounds).not.toBeNull();expect(bounds!.height).toBeGreaterThanOrEqual(44);
 }
 await center.getByRole('link',{name:'SOUL ASCENSION GAMES',exact:true}).click();
 await expect(page).toHaveURL(/soul-ascension-games\.html$/);
 await expect(page.getByRole('heading',{name:'SOUL ASCENSION',exact:true})).toBeVisible();
 await page.locator('#reset').click();await expect(page.locator('#word')).toHaveText('Select tiles');
});
