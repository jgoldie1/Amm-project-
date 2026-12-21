import test from 'node:test'
import assert from 'node:assert/strict'
import {generateKeyPairSync} from 'node:crypto'
import {mkdtemp,writeFile,readFile,stat,rm} from 'node:fs/promises'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {sealReleaseEvidence,openReleaseEvidence,MAX_EVIDENCE_PLAINTEXT,MAX_EVIDENCE_ENVELOPE} from '../../lib/tryamm-pq-release-evidence.mjs'
import {localReleaseObservation,localReleaseReport} from '../scripts/founder-release-factory.mjs'
const revision='a'.repeat(40),other='b'.repeat(40)
const keys=generateKeyPairSync('ml-kem-768'),wrong=generateKeyPairSync('ml-kem-768')
const observation={schema:'tryamm.release-factory-observation.v1',capturedAt:new Date().toISOString(),candidateSha:revision,branches:[939,970].map(pr=>({pr,headSha:other,draft:true,state:'open',relation:'ancestor',runs:[]})),candidateCI:{revision,events:[],runs:[]},physicalIssue:{number:933,state:'open'},acceptance:[],publishAuthority:false,spendAuthority:false}
const data=Buffer.from(JSON.stringify(observation))
test('real ML-KEM-768 encapsulation + AES-GCM roundtrip',()=>{
 const a=sealReleaseEvidence(data,keys.publicKey,revision),b=sealReleaseEvidence(data,keys.publicKey,revision)
 assert.notDeepEqual(a,b);assert.deepEqual(openReleaseEvidence(a,keys.privateKey,revision),data)
 assert.ok(!a.includes(Buffer.from('publishAuthority')))
})
test('incorrect revision, key, key type, and oversize are rejected',()=>{
 const a=sealReleaseEvidence(data,keys.publicKey,revision)
 for(const [bytes,key,rev] of [[a,keys.privateKey,other],[a,wrong.privateKey,revision],[a,keys.publicKey,revision],[Buffer.alloc(MAX_EVIDENCE_ENVELOPE+1),keys.privateKey,revision]])assert.throws(()=>openReleaseEvidence(bytes,key,rev))
 assert.throws(()=>sealReleaseEvidence(Buffer.alloc(MAX_EVIDENCE_PLAINTEXT+1),keys.publicKey,revision))
 assert.throws(()=>sealReleaseEvidence(data,generateKeyPairSync('ed25519').publicKey,revision))
})
test('modified encapsulation, salt, nonce, tag, ciphertext and recipient cannot decrypt',()=>{
 const original=JSON.parse(sealReleaseEvidence(data,keys.publicKey,revision))
 for(const field of ['kem','salt','iv','tag','data','recipient']){
  const v=original[field];const changed=(v[0]==='0'?'1':'0')+v.slice(1)
  assert.throws(()=>openReleaseEvidence(Buffer.from(JSON.stringify({...original,[field]:changed})),keys.privateKey,revision),field)
 }
})
test('existing local release factory reads encrypted evidence, retains HOLD, and fails closed',async t=>{
 const dir=await mkdtemp(join(tmpdir(),'tryamm-pq-test-'))
 const previous={file:process.env.TRYAMM_RELEASE_OBSERVATION,key:process.env.TRYAMM_RELEASE_OBSERVATION_KEY_FILE}
 t.after(async()=>{for(const [name,value] of [['TRYAMM_RELEASE_OBSERVATION',previous.file],['TRYAMM_RELEASE_OBSERVATION_KEY_FILE',previous.key]]){if(value===undefined)delete process.env[name];else process.env[name]=value}await rm(dir,{recursive:true,force:true})})
 const file=join(dir,'evidence'),key=join(dir,'recipient.pem')
 await writeFile(file,sealReleaseEvidence(data,keys.publicKey,revision),{mode:0o600})
 await writeFile(key,keys.privateKey.export({type:'pkcs8',format:'pem'}),{mode:0o600})
 process.env.TRYAMM_RELEASE_OBSERVATION=file
 process.env.TRYAMM_RELEASE_OBSERVATION_KEY_FILE=key
 assert.equal((await localReleaseObservation(revision)).candidateSha,revision)
 const report=await localReleaseReport(revision)
 assert.equal(report.releaseStatus,'HOLD');assert.equal(report.publishAuthority,false)
 await assert.rejects(localReleaseObservation(other))
 await writeFile(file,data)
 await assert.rejects(localReleaseObservation(revision))
 delete process.env.TRYAMM_RELEASE_OBSERVATION_KEY_FILE
 assert.equal((await localReleaseObservation(revision)).candidateSha,revision)
})

test('local sealing CLI creates a private-mode file and refuses overwrite',async t=>{
 const dir=await mkdtemp(join(tmpdir(),'tryamm-pq-cli-'))
 t.after(()=>rm(dir,{recursive:true,force:true}))
 const input=join(dir,'input.json'),pub=join(dir,'public.pem'),out=join(dir,'evidence.pqe')
 await writeFile(input,data);await writeFile(pub,keys.publicKey.export({type:'spki',format:'pem'}))
 const script=fileURLToPath(new URL('../scripts/seal-release-observation.mjs',import.meta.url))
 const run=()=>execFileSync(process.execPath,[script,input,pub,out],{stdio:'pipe'})
 run()
 assert.equal((await stat(out)).mode&0o777,0o600)
 assert.deepEqual(openReleaseEvidence(await readFile(out),keys.privateKey,revision),data)
 assert.throws(run)
})
