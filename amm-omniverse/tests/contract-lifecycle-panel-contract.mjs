import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const source=readFileSync(new URL('../src/components/ContractLifecyclePanel.tsx',import.meta.url),'utf8')
for(const phrase of ['Defense Supplier Desk','Department of Defense','Defense Logistics Agency','Contract register','Invoice and payment milestone register','CMMC level','cloud authorization','subcontractors and suppliers','not a verified award','does not submit an invoice','local browser storage','classified','FCI/CUI']){
 assert.ok(source.toLowerCase().includes(phrase.toLowerCase()),'Missing contract lifecycle safeguard: '+phrase)
}
assert.match(source,/status: 'draft' \| 'approved' \| 'submitted' \| 'accepted' \| 'paid' \| 'disputed'/)
assert.match(source,/role: 'prime' \| 'subcontractor' \| 'supplier'/)
console.log('TRYAMM contract lifecycle / contract-to-cash checks passed.')
