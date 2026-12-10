import {readFile, writeFile} from 'node:fs/promises'
import path from 'node:path'
import {districtReleaseGate} from '../../lib/district-release-gate.mjs'

const [previewDir, playwrightReport, revision, output] = process.argv.slice(2)
const worker = JSON.parse(await readFile(path.join(previewDir, 'worker-report.json'), 'utf8'))
const browser = JSON.parse(await readFile(playwrightReport, 'utf8'))
const expectedProjects = ['desktop-chromium', 'mobile-chromium']
const allSpecs = suite => [...(suite.specs ?? []), ...(suite.suites ?? []).flatMap(allSpecs)]
const specs = allSpecs(browser)

if (worker.schema !== 'tryamm.world-preview-worker.v1' || worker.productionCertified !== false ||
    !Array.isArray(worker.results) || worker.results.length === 0) throw new Error('Invalid worker report')

const districts = worker.results.map(job => {
  const matching = specs.filter(spec => spec.title === 'Super VQuantum district acceptance: '+job.cityId)
  const tests = matching.flatMap(spec => spec.tests ?? [])
  const browserPassed = tests.length === expectedProjects.length && expectedProjects.every(project =>
    tests.some(test => test.projectName === project && test.status === 'expected' &&
      test.results?.length === 1 && test.results[0].status === 'passed'))
  const assetsPassed = job.geometryVerified === true && /^[a-f0-9]{64}$/.test(job.sha256)
  const successfulChecks = [
    ...(assetsPassed && browserPassed ? ['assets'] : []),
    ...(browserPassed ? ['collision', 'navigation'] : []),
  ]
  const gate = districtReleaseGate({revision,evidence:successfulChecks.map(check => ({check,revision,passed:true}))})
  return {cityId:job.cityId,geometrySha256:job.sha256,browserPassed,assetsPassed,verifiedChecks:successfulChecks,gate}
})

await writeFile(output, JSON.stringify({
  schema:'tryamm.super-vquantum-district-release.v1',revision,districts,productionCertified:false,publish:false,
}, null, 2)+'\n')
if (districts.some(result => !result.browserPassed || !result.assetsPassed)) throw new Error('District preview acceptance did not pass on both browsers')
