import test from 'node:test'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {mkdtempSync,readFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {mixReelAudioOffline} from '../scripts/quantum-audio-mixer.mjs'
test('real multitrack mix produces validated stereo WAV and rejects invalid sources',()=>{
 const dir=mkdtempSync(join(tmpdir(),'tryamm-mix-test-'))
 try{
  const tenantId='tenant-a',sources=new Map()
  const assets=[440,660].map((frequency,i)=>{
   const assetId='track-'+i,path=join(dir,assetId+'.wav')
   const r=spawnSync('ffmpeg',['-nostdin','-v','error','-f','lavfi','-i','sine=frequency='+frequency+':sample_rate=48000','-t','2','-c:a','pcm_s16le',path])
   assert.equal(r.status,0);sources.set(assetId,path)
   return {tenantId,assetId,kind:'audio',mediaDigest:createHash('sha256').update(readFileSync(path)).digest('hex'),rightsEvidenceDigest:'a'.repeat(64)}
  })
  const project={tenantId,projectId:'audio-1',channel:'holosoap',aspectRatio:'16:9',durationMs:1000,assets}
  const tracks=[{assetId:'track-0',role:'dialogue',inMs:0,outMs:1000,startMs:0,gainDb:0},{assetId:'track-1',role:'music',inMs:0,outMs:500,startMs:500,gainDb:-12}]
  const outputPath=join(dir,'mix.wav'),resolveAsset=id=>sources.get(id)
  const result=mixReelAudioOffline({project,tracks},{tenantId,resolveAsset,outputPath})
  assert.equal(result.rendered,true);assert.equal(result.published,false);assert.equal(result.channels,2);assert.equal(result.sampleRate,48000);assert.ok(Math.abs(result.durationMs-1000)<=30);assert.equal(result.mediaDigest,createHash('sha256').update(readFileSync(outputPath)).digest('hex'))
  const pcm=spawnSync('ffmpeg',['-nostdin','-v','error','-i',outputPath,'-f','s16le','-ac','1','-']).stdout
  function amplitude(freq,start,end){let re=0,im=0;for(let n=start;n<end;n++){const v=pcm.readInt16LE(n*2),a=2*Math.PI*freq*n/48000;re+=v*Math.cos(a);im+=v*Math.sin(a)}return Math.hypot(re,im)/(end-start)}
  assert.ok(amplitude(440,4800,19200)>100)
  assert.ok(amplitude(660,28800,43200)>20)
  assert.ok(amplitude(660,4800,19200)<5)
  assert.throws(()=>mixReelAudioOffline({project,tracks},{tenantId,resolveAsset,outputPath}))
  assert.throws(()=>mixReelAudioOffline({project,tracks:[{...tracks[0],startMs:900}]},{tenantId,resolveAsset,outputPath:join(dir,'bad.wav')}),TypeError)
  assets[0].mediaDigest='b'.repeat(64)
  assert.throws(()=>mixReelAudioOffline({project,tracks},{tenantId,resolveAsset,outputPath:join(dir,'bad.wav')}),/digest mismatch/)
 }finally{rmSync(dir,{recursive:true,force:true})}
})
