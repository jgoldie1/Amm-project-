import {test,expect} from '@playwright/test'
function fixture(){
 const rate=8000,frames=16*rate,b=Buffer.alloc(44+frames*2)
 b.write('RIFF',0);b.writeUInt32LE(b.length-8,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(rate,24);b.writeUInt32LE(rate*2,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(frames*2,40)
 for(let i=5.1*rate;i<5.14*rate;i++)b.writeInt16LE(20000,44+i*2)
 return b
}
test('HoloLab uses local PCM transients to align storyboard scene cuts',async({page})=>{
 test.setTimeout(90000)
 await page.goto('/holo-lab')
 const studio=page.getByRole('region',{name:'Quantum Creative Factory'})
 await expect(studio).toBeVisible({timeout:30000})
 await studio.getByRole('button',{name:'Compile storyboard'}).click()
 await studio.getByLabel('Optional original or licensed PCM WAV soundtrack').setInputFiles({name:'synthetic.wav',mimeType:'audio/wav',buffer:fixture()})
 await studio.getByRole('button',{name:'Align scene cuts to audio'}).click()
 await expect(studio.getByText('1 scene cuts aligned to estimated transients. Total duration preserved.')).toBeVisible()
 await expect(studio.getByText('0.00–5.10 seconds',{exact:true})).toBeVisible()
})
test('Business OS exposes 10 ERP domains and domain-specific evidence prompts',async({page})=>{
 test.setTimeout(90000)
 await page.goto('/business-os')
 const panel=page.getByRole('region',{name:'Quantum ERP Playbook'})
 await expect(panel).toBeVisible({timeout:30000})
 await expect(panel.getByLabel('ERP workflow').locator('option')).toHaveCount(10)
 await panel.getByLabel('ERP workflow').selectOption('inventory')
 await expect(panel.getByLabel('Review task').locator('option')).toHaveCount(10)
 await panel.getByLabel('Review task').selectOption('inventory-quality')
 await expect(panel.getByLabel('Review prompt')).toHaveValue(/stock movements, cycle counts/)
})
