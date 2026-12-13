import assert from 'node:assert/strict'
import {mkdtemp, readFile, rm, stat, writeFile} from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'
import {writePreview} from '../scripts/global-builder-preview.mjs'
import {runBuilderJobs} from '../scripts/global-builder-worker.mjs'

const job = {id:'chicago-preview',cityId:'chicago'}
async function outputDirectory(t) {
  const directory = await mkdtemp(path.join(os.tmpdir(), 'streetverse-worker-'))
  t.after(() => rm(directory, {recursive:true,force:true}))
  return path.join(directory, 'review')
}

test('retries a corrupted preview and stages verified geometry and its checkpoint together', async t => {
  const output = await outputDirectory(t)
  let attempts = 0
  const [result] = await runBuilderJobs([job], output, async (city, district) => {
    await writePreview(city, district)
    if (++attempts === 1) await writeFile(path.join(district, city, 'preview.glb'), 'corrupt')
  })
  const report = JSON.parse(await readFile(path.join(output, 'worker-report.json'), 'utf8'))
  assert.equal(result.checkpoint.attempts, 2)
  assert.equal(result.checkpoint.state, 'AWAITING_VERIFICATION')
  assert.equal(result.geometryVerified, true)
  assert.equal(report.productionCertified, false)
  assert.deepEqual(report.results, [result])
})

test('three failed attempts leave no published preview and duplicate jobs are refused', async t => {
  const output = await outputDirectory(t)
  let attempts = 0
  await assert.rejects(runBuilderJobs([job], output, async () => {attempts++; throw new Error('broken')}), /after 3 attempts/)
  assert.equal(attempts, 3)
  await assert.rejects(stat(output), {code:'ENOENT'})
  await assert.rejects(runBuilderJobs([job, job], output), /Duplicate/)
})

test('district playtest validates layout, swept movement and inspection progress',async()=>{
 const {planPreview}=await import('../scripts/global-builder-preview.mjs')
 const {createDistrictPlaytest,canWalk,inspectStation}=await import('../src/runtime/StreetVerseDistrictPlaytest.mjs')
 const plan=planPreview('chicago'),layout=createDistrictPlaytest(plan.buildings)
 assert.equal(canWalk(layout,{x:0,z:0},{x:0,z:-12}),true)
 assert.equal(canWalk(layout,{x:0,z:24},{x:48,z:24}),false)
 assert.equal(canWalk(layout,{x:0,z:0},{x:59,z:0}),false)
 assert.equal(canWalk(layout,{x:0,z:0},{x:NaN,z:0}),false)
 assert.throws(()=>createDistrictPlaytest(plan.buildings.slice(1)))
 assert.throws(()=>createDistrictPlaytest([...plan.buildings.slice(1),plan.buildings[1]]))
 let progress=inspectStation(layout,[],{x:0,z:0})
 assert.equal(progress.inspected,null)
 progress=inspectStation(layout,[],{x:0,z:-12})
 assert.deepEqual(progress.visited,['north'])
 assert.equal(inspectStation(layout,progress.visited,{x:0,z:-12}).inspected,null)
 progress=inspectStation(layout,progress.visited,{x:12,z:0})
 progress=inspectStation(layout,progress.visited,{x:0,z:12})
 assert.equal(progress.completed,true)
 assert.equal(progress.rewardAuthorized,false)
 assert.equal(progress.publishAuthority,false)
})
