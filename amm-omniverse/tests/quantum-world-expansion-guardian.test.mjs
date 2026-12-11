import assert from 'node:assert/strict'
import {WORLD_PROOF_GATES,reviewWorldCandidate} from '../src/runtime/QuantumWorldExpansionGuardian.mjs'
const c={id:'circle-park',sha256:'a'.repeat(64),meshCount:1626,bytes:1000}
const evidence=WORLD_PROOF_GATES.map(gate=>({gate,status:'pass',sha256:c.sha256,artifact:'review/'+gate}))
assert.equal(reviewWorldCandidate(c,[]).missing.length,12)
assert.equal(reviewWorldCandidate(c,evidence).reviewStatus,'eligible-for-manual-review')
assert.equal(reviewWorldCandidate(c,evidence).publishAuthority,false)
assert.equal(reviewWorldCandidate(c,evidence.map(e=>({...e,sha256:'b'.repeat(64)}))).missing.length,12)
assert.equal(reviewWorldCandidate(c,evidence.slice(1)).reviewStatus,'blocked')
assert.throws(()=>reviewWorldCandidate({...c,meshCount:0},evidence))
console.log('World expansion guardian contract passed')
