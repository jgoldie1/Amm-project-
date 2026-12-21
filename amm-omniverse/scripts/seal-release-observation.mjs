// Local CLI: node scripts/seal-release-observation.mjs input.json recipient-public.pem output.pqe
import {readFile,stat,writeFile} from 'node:fs/promises'
import {parseReleaseObservation,MAX_RELEASE_OBSERVATION_BYTES} from '../src/runtime/QuantumReleaseFactory.ts'
import {sealReleaseEvidence} from '../../lib/tryamm-pq-release-evidence.mjs'
const [input,recipient,out]=process.argv.slice(2)
if(!input||!recipient||!out||process.argv.length!==5)throw Error('Expected input, recipient public key and new output file')
const info=await stat(input),keyInfo=await stat(recipient)
if(!info.isFile()||info.size>MAX_RELEASE_OBSERVATION_BYTES||!keyInfo.isFile()||keyInfo.size>16384)throw Error('Invalid input file')
const data=await readFile(input),key=await readFile(recipient)
try{
 const observation=parseReleaseObservation(data.toString('utf8'))
 const envelope=sealReleaseEvidence(data,key,observation.candidateSha)
 await writeFile(out,envelope,{flag:'wx',mode:0o600})
}finally{data.fill(0)}
