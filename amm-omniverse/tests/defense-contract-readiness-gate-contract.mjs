import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const component = readFileSync(new URL('../src/components/DefenseContractReadinessCenter.tsx', import.meta.url), 'utf8')
const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8')

for (const phrase of [
  'DO NOT UPLOAD OR ENTER FCI, CUI',
  'Unknown / not confirmed — HOLD',
  'Classified — STOP',
  'DFARS 252.204-7012',
  'DFARS 252.204-7019 / -7020',
  'DFARS 252.204-7021 / -7025',
  'System Security Plan',
  'SPRS score',
  'incident response',
  'Subcontractor / supplier flow-down',
  'Export-control',
  'foreign access',
  'public AI',
  'not a CMMC assessment',
  'Phase II implementation requirements',
  'Phase I self-assessment requirements remain in effect',
  'FedRAMP Moderate baseline',
  'within 72 hours of discovery',
  'at least 90 days',
  'DoD-approved medium-assurance certificate',
]) assert.ok(component.toLowerCase().includes(phrase.toLowerCase()), 'Missing defense readiness safeguard: ' + phrase)

assert.match(component, /const canReceive = !protectedInfo \|\| \(allRequired && levelConfirmed/)
assert.match(component, /infoType === 'classified'/)
assert.match(app, /DefenseContractReadinessCenter/)
assert.match(app, /showDefenseReadiness/)
console.log('Defense contract cybersecurity readiness gate contract checks passed.')
