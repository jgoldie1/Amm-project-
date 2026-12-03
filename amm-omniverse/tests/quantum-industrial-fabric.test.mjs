import test from 'node:test'
import assert from 'node:assert/strict'
import { INDUSTRIAL_MODULES, prepareIndustrialEvidence } from '../src/data/QuantumIndustrialFabric.ts'

const ids = ['material-passport','product-dna','nano-factory','chip-foundry','recycling','robotic-assembly','weather-filtration','energy','maintenance','immune-system','regression','supply-chain','factory-marketplace','ip-vault','construction']
const fields = ['designDigest','materialDigest','inspectionDigest','reviewDigest']
const valid = {moduleId:ids[0],designDigest:'a'.repeat(64),materialDigest:'b'.repeat(64),inspectionDigest:'c'.repeat(64),reviewDigest:'d'.repeat(64)}
test('exact industrial module inventory without duplicate registrations',()=>{
 assert.deepEqual(INDUSTRIAL_MODULES.map(m=>m[0]).sort(),[...ids].sort())
})
for (const moduleId of ids) test(moduleId+' returns immutable review-only evidence',()=>{
 const result=prepareIndustrialEvidence({...valid,moduleId,physicalExecutionAllowed:true,publicationAllowed:true,settlementAllowed:true,chainAnchoringAllowed:true})
 assert.equal(result.moduleId,moduleId)
 assert.equal(result.schema,'tryamm.industrial.evidence.v1')
 assert.equal(result.mode,'review-only')
 for(const field of fields) assert.equal(result[field],valid[field])
 for(const flag of ['physicalExecutionAllowed','publicationAllowed','settlementAllowed','chainAnchoringAllowed']) assert.equal(result[flag],false)
 assert.ok(Object.isFrozen(result))
})
test('unknown module rejected',()=>assert.throws(()=>prepareIndustrialEvidence({...valid,moduleId:'unknown'}),/Unknown industrial module/))
for(const field of fields) test(field+' rejects malformed references',()=>{
 for(const value of [undefined,null,42,'','g'.repeat(64),'a'.repeat(63),'A'.repeat(64),'a'.repeat(65)])
  assert.throws(()=>prepareIndustrialEvidence({...valid,[field]:value}),/Invalid evidence digest/)
})
