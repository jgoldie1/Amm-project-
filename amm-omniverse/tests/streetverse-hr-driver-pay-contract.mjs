import fs from 'node:fs'
const model=fs.readFileSync(new URL('../src/logistics/driverCompensation.ts',import.meta.url),'utf8')
const ui=fs.readFileSync(new URL('../src/components/StreetVerseWorkforceHRCenter.tsx',import.meta.url),'utf8')
const fleet=fs.readFileSync(new URL('../src/components/FleetOwnerOperatorCenter.tsx',import.meta.url),'utf8')
for(const x of ['Never withhold wages','separately disclosed','human payroll approval'])if(!model.toLowerCase().includes(x.toLowerCase()))throw new Error('Pay protection missing '+x)
for(const x of ['Recruiting','Interview & selection','HR onboarding','StreetVerse training','Detention & driver pay','reasonable accommodations','Detention clock','Net driver accessorial pay'])if(!ui.toLowerCase().includes(x.toLowerCase()))throw new Error('Feature missing '+x)
if(!fleet.includes('StreetVerseWorkforceHRCenter'))throw new Error('Fleet center integration missing')
console.log('StreetVerse HR onboarding + interview + detention pay contract: PASS')
