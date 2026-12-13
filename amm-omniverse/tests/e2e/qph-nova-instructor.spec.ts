import {test,expect} from '@playwright/test';
test('NOVA teaches the active track with optional coaching and avatar',async({page})=>{
 await page.goto('/vibe-code');
 const quest=page.getByRole('region',{name:'QPH Hebrew CodeQuest'});
 const nova=quest.getByRole('region',{name:'NOVA digital instructor'});
 await expect(nova.getByRole('heading')).toHaveText('NOVA · Alphabet recognition');
 await nova.getByRole('button',{name:'Show coaching hint'}).click();
 await expect(nova.getByText('Compare the letter names, not just the shapes.')).toBeVisible();
 await quest.getByRole('button',{name:'Coding world'}).click();
 await expect(nova.getByLabel('NOVA lesson transcript')).toContainText('Beth adds two values');
 await nova.getByRole('button',{name:'Show NOVA 3D avatar'}).click();
 await expect(nova.getByRole('button',{name:'Hide NOVA 3D avatar'})).toHaveAttribute('aria-expanded','true');
 await nova.getByRole('button',{name:'Hide NOVA 3D avatar'}).click();
 await expect(nova.getByRole('button',{name:'Show NOVA 3D avatar'})).toBeVisible();
});
