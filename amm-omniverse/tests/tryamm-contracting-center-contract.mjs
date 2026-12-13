import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
const center=await readFile(new URL('../src/components/TRYAMMContractingCenter.tsx',import.meta.url),'utf8')
const app=await readFile(new URL('../src/App.tsx',import.meta.url),'utf8')
const home=await readFile(new URL('../src/components/TryAMMHome.tsx',import.meta.url),'utf8')
for(const text of ['SAM.gov Contract Opportunities','SBA Certifications','SBA SUBNet','APEX Accelerators','Illinois BidBuy','MBE or DBE','African American-owned','black-owned','opportunity tracker','proposal brief','no automatic submission','local workspace only','Human approval','deadline'])assert.ok(center.toLowerCase().includes(text.toLowerCase()),'contract center should include '+text)
assert.ok(center.includes('localStorage.getItem')&&center.includes('localStorage.setItem'),'profile/checklist/opportunity state should be browser-persisted')
assert.ok(center.includes('window.open')===false,'do not auto-open or submit to procurement sites')
assert.ok(app.includes("'/government-contracts'")&&app.includes('TRYAMMContractingCenter'),'contracting portal deep-link must open app center')
assert.ok(home.includes('Government + Supplier Contracts'),'TRYAMM home must advertise contracting center')
assert.ok(center.includes('not affiliated with SAM.gov'),'clear independent-platform disclaimer')
console.log('TRYAMM contracting center contract passed')
