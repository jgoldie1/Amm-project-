import {test,expect} from '@playwright/test';
test('Hebrew keyboard writes and edits all three script modes',async({page})=>{
 await page.goto('/vibe-code');
 const keyboard=page.getByRole('region',{name:'Quantum Hebrew Keyboard'});
 await expect(keyboard).toBeVisible({timeout:30000});
 await keyboard.getByRole('button',{name:'Type Aleph',exact:true}).click();
 await keyboard.getByRole('button',{name:'Type Beth',exact:true}).click();
 await expect(keyboard.getByLabel('Typed text')).toHaveValue('𐤀𐤁');
 await keyboard.getByRole('button',{name:'Backspace',exact:true}).click();
 await expect(keyboard.getByLabel('Typed text')).toHaveValue('𐤀');
 await keyboard.getByRole('button',{name:'Clear',exact:true}).click();
 await keyboard.getByLabel('Keyboard mode').selectOption('modern');
 await keyboard.getByRole('button',{name:'Type Aleph',exact:true}).click();
 await expect(keyboard.getByLabel('Typed text')).toHaveValue('א');
 await keyboard.getByLabel('Keyboard mode').selectOption('english');
 await keyboard.getByRole('button',{name:'Type a',exact:true}).click();
 await expect(keyboard.getByLabel('Typed text')).toHaveValue('אa');
});
