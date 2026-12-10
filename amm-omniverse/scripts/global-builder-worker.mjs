import {createHash} from 'node:crypto'
import {mkdir, mkdtemp, readFile, rename, rm, writeFile} from 'node:fs/promises'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
import {advanceCheckpoint, newCheckpoint} from '../../lib/world-construction-memory.mjs'
import {assertGeometryProofQuality} from '../src/data/StreetVerseQualityTarget.ts'
import {planPreview, writePreview} from './global-builder-preview.mjs'

async function verifyPreview(directory, cityId) {
  const cityDirectory = path.join(directory, cityId)
  const manifest = JSON.parse(await readFile(path.join(cityDirectory, 'manifest.json'), 'utf8'))
  const bytes = await readFile(path.join(cityDirectory, 'preview.glb'))
  const plan = planPreview(cityId)
  assertGeometryProofQuality(manifest.quality)
  if (manifest.cityId !== cityId || manifest.schema !== plan.schema ||
      manifest.productionCertified !== false || manifest.publishAuthority !== false ||
      manifest.realWorldReconstruction !== false || manifest.geometry?.file !== 'preview.glb' ||
      manifest.geometry.bytes !== bytes.length || bytes.length < 20 ||
      bytes.toString('ascii', 0, 4) !== 'glTF' || bytes.readUInt32LE(4) !== 2 ||
      bytes.readUInt32LE(8) !== bytes.length ||
      createHash('sha256').update(bytes).digest('hex') !== manifest.geometry.sha256) {
    throw new Error('Preview manifest or geometry did not verify')
  }
  const jsonLength = bytes.readUInt32LE(12)
  if (jsonLength > bytes.length - 20 || bytes.toString('ascii', 16, 20) !== 'JSON') {
    throw new Error('Preview GLB has an invalid JSON chunk')
  }
  const gltf = JSON.parse(bytes.toString('utf8', 20, 20 + jsonLength))
  if (manifest.geometry.meshCount !== plan.buildings.length + plan.roads.length + 1 ||
      gltf.meshes?.length !== manifest.geometry.meshCount ||
      gltf.scenes?.[gltf.scene ?? 0]?.extras?.cityId !== cityId) {
    throw new Error('Preview geometry does not match its city plan')
  }
  return manifest.geometry.sha256
}

export async function runBuilderJobs(jobs, output, generate = writePreview) {
  if (!Array.isArray(jobs) || jobs.length < 1 || jobs.length > 8) throw new RangeError('Expected 1–8 build jobs')
  const ids = new Set()
  const cities = new Set()
  for (const job of jobs) {
    newCheckpoint(job?.id)
    planPreview(job?.cityId)
    if (ids.has(job.id) || cities.has(job.cityId)) throw new Error('Duplicate build job or city')
    ids.add(job.id)
    cities.add(job.cityId)
  }

  const destination = path.resolve(output)
  const parent = path.dirname(destination)
  await mkdir(parent, {recursive:true})
  const staging = await mkdtemp(path.join(parent, '.world-preview-'))
  try {
    const results = []
    for (const job of jobs) {
      let checkpoint = newCheckpoint(job.id)
      while (checkpoint.state === 'QUEUED') {
        checkpoint = advanceCheckpoint(checkpoint, 'START')
        try {
          await generate(job.cityId, staging)
          const sha256 = await verifyPreview(staging, job.cityId)
          checkpoint = advanceCheckpoint(checkpoint, 'FINISH')
          results.push({checkpoint,cityId:job.cityId,sha256,geometryVerified:true})
        } catch (error) {
          checkpoint = advanceCheckpoint(checkpoint, 'FAIL')
          await rm(path.join(staging, job.cityId), {recursive:true,force:true})
          if (checkpoint.state === 'FAILED') throw new Error(`Build failed for ${job.id} after ${checkpoint.attempts} attempts`, {cause:error})
        }
      }
    }
    await writeFile(path.join(staging, 'worker-report.json'), JSON.stringify({
      schema:'tryamm.world-preview-worker.v1',
      scope:'synthetic geometry preview',
      productionCertified:false,
      results,
    }, null, 2)+'\n')
    await rename(staging, destination)
    return results
  } finally {
    await rm(staging, {recursive:true,force:true})
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const jobs = JSON.parse(await readFile(new URL('./global-builder-jobs.json', import.meta.url), 'utf8'))
  const results = await runBuilderJobs(jobs, process.argv[2] || 'test-results/scheduled-district-previews')
  console.log(`Staged ${results.length} verified synthetic district previews.`)
}
