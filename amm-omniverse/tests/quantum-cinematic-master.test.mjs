import test from 'node:test'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {mkdtempSync,readFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {masterCinematicOffline,CINEMATIC_PRESETS} from '../scripts/quantum-cinematic-master.mjs'
test('real cinematic master combines decoded audio and video and rejects arbitrary effects',()=>{
 const dir=mkdtempSync(join(tmpdir(),'tryamm-master-test-'))
 try{
 const tenantId='tenant-a',v=join(dir,'v.mp4'),a=join(dir,'a.wav')
 assert.equal(spawnSync('ffmpeg',['-nostdin','-v','error','-f','lavfi','-i','testsrc2=size=320x240:rate=30','-t','1','-c:v','libx264','-threads','2',v]).status,0)
 assert.equal(spawnSync('ffmpeg',['-nostdin','-v','error','-f','lavfi','-i','sine=frequency=440:sample_rate=48000','-t','1',a]).status,0)
 const digest=p=>createHash('sha256').update(readFileSync(p)).digest('hex')
 const assets=[['video',v],['audio',a]].map(([kind,path])=>({tenantId,assetId:kind,kind,mediaDigest:digest(path),rightsEvidenceDigest:'a'.repeat(64)}))
 const project={tenantId,projectId:'cinema',channel:'holosoap',aspectRatio:'16:9',durationMs:1000,assets}
 const edit={project,clips:[{assetId:'video',inMs:0,outMs:1000}],assetDurations:[{tenantId,assetId:'video',mediaDigest:digest(v),durationMs:1000}]}
 const tracks=[{assetId:'audio',role:'music',inMs:0,outMs:1000,startMs:0,gainDb:-3}]
 const outputPath=join(dir,'master.mp4'),opts={tenantId,resolveAsset:id=>id==='video'?v:a,outputPath}
 const r=masterCinematicOffline({edit,tracks,preset:'monochrome'},opts)
 assert.equal(r.audioIncluded,true);assert.equal(r.published,false);assert.equal(r.width,1280);assert.equal(r.mediaDigest,digest(outputPath));assert.ok(Math.abs(r.durationMs-1000)<=100)
 assert.equal(CINEMATIC_PRESETS.length,5)
 assert.throws(()=>masterCinematicOffline({edit,tracks,preset:'movie=arbitrary-file'},opts),TypeError)
 }finally{rmSync(dir,{recursive:true,force:true})}
})
