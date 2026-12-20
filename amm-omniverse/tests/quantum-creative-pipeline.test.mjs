import test from 'node:test'
import assert from 'node:assert/strict'
import {compileCreativeStoryboard,creativeToolReview} from '../src/runtime/QuantumCreativePipeline.ts'
const scene={title:'Opening',description:'Original sketch',seconds:5,style:'cinematic'}
test('compile deterministic contiguous scene timeline',()=>{
 const input={title:'Demo',scenes:[scene,{...scene,seconds:10}]}
 const r=compileCreativeStoryboard(input)
 assert.deepEqual(r.scenes.map(s=>[s.startSeconds,s.endSeconds]),[[0,5],[5,15]])
 assert.equal(r.durationSeconds,15)
 assert.deepEqual(r,compileCreativeStoryboard(input))
 for(const k of ['mediaGenerated','rightsVerified','externalExecutionAuthorized','publishAuthorized'])assert.equal(r[k],false)
})
test('reject invalid scenes, excessive duration and unsupported styles',()=>{
 for(const scenes of [[],Array(13).fill(scene),Array(6).fill({...scene,seconds:60}),[{...scene,seconds:NaN}],[{...scene,style:'external-script'}],[{...scene,title:' '}]]){
  assert.throws(()=>compileCreativeStoryboard({title:'Demo',scenes}))
 }
})
test('all fifteen tool references remain non-executable',()=>{
 const r=creativeToolReview()
 assert.equal(r.length,15)
 assert.equal(new Set(r.map(t=>t.name)).size,15)
 assert.equal(r.filter(t=>t.state==='existing-dependency').length,2)
 assert.ok(r.every(t=>!t.executionAuthorized&&!t.licenseVerified&&!t.securityVerified))
})
