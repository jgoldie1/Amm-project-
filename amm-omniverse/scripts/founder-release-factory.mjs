// Local, explicitly configured observation source. No provider calls, credentials or builds.
import {readFile,stat} from 'node:fs/promises'
import {parseReleaseObservation,deriveReleaseReport,MAX_RELEASE_OBSERVATION_BYTES} from '../src/runtime/QuantumReleaseFactory.ts'
import {openReleaseEvidence,MAX_EVIDENCE_ENVELOPE} from '../../lib/tryamm-pq-release-evidence.mjs'

async function boundedFile(file,max){
 const info=await stat(file)
 if(!info.isFile()||info.size>max)throw Error('Release observation unavailable')
 const b=await readFile(file)
 if(b.length>max)throw Error('Release observation unavailable')
 return b
}
export async function localReleaseObservation(expected=process.env.TRYAMM_RELEASE_EXPECTED_SHA||process.env.GITHUB_SHA||null){
 const file=process.env.TRYAMM_RELEASE_OBSERVATION
 const keyFile=process.env.TRYAMM_RELEASE_OBSERVATION_KEY_FILE
 if(!file){if(keyFile)throw Error('Encrypted release observation unavailable');return undefined}
 if(!keyFile)return parseReleaseObservation((await boundedFile(file,MAX_RELEASE_OBSERVATION_BYTES)).toString('utf8'))
 // Explicit opt-in only. Never fall back to a plaintext observation on decryption failure.
 const payload=await boundedFile(file,MAX_EVIDENCE_ENVELOPE)
 const key=await boundedFile(keyFile,16384)
 let clear
 try{
  clear=openReleaseEvidence(payload,key,expected)
  const observation=parseReleaseObservation(clear.toString('utf8'))
  if(observation.candidateSha!==expected)throw Error('Encrypted observation revision mismatch')
  return observation
 }finally{key.fill(0);clear?.fill(0)}
}
export async function localReleaseReport(expected=process.env.TRYAMM_RELEASE_EXPECTED_SHA||process.env.GITHUB_SHA||null){
 return deriveReleaseReport(await localReleaseObservation(expected),expected)
}
