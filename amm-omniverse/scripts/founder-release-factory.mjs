// Local, explicitly configured observation source. No provider calls, credentials or builds.
import {readFile,stat} from 'node:fs/promises'
import {parseReleaseObservation,deriveReleaseReport,MAX_RELEASE_OBSERVATION_BYTES} from '../src/runtime/QuantumReleaseFactory.ts'
export async function localReleaseObservation(){
 const file=process.env.TRYAMM_RELEASE_OBSERVATION
 if(!file)return undefined
 const info=await stat(file)
 if(!info.isFile()||info.size>MAX_RELEASE_OBSERVATION_BYTES)throw Error('Release observation unavailable')
 return parseReleaseObservation(await readFile(file,'utf8'))
}
export async function localReleaseReport(expected=process.env.TRYAMM_RELEASE_EXPECTED_SHA||process.env.GITHUB_SHA||null){
 return deriveReleaseReport(await localReleaseObservation(),expected)
}
