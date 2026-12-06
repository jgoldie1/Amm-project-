import test from 'node:test'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {mkdtempSync,readFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {createHash} from 'node:crypto'
import {renderReelOffline} from '../scripts/quantum-reel-render.mjs'
test('real synthetic video trims render and decode in both aspect ratios',()=>{
 const dir=mkdtempSync(join(tmpdir(),'tryamm-render-test-'))
 try{
 const source=join(dir,'source.mp4')
 const r=spawnSync('ffmpeg',['-nostdin','-v','error','-f','lavfi','-i','testsrc2=size=320x240:rate=30','-t','2','-c:v','libx264','-threads','2','-pix_fmt','yuv420p',source])
 assert.equal(r.status,0)
 const tenantId='tenant-a',mediaDigest=createHash('sha256').update(readFileSync(source)).digest('hex')
 const input={project:{tenantId,projectId:'reel',channel:'holosoap',aspectRatio:'9:16',durationMs:1000,assets:[{tenantId,assetId:'source',kind:'video',mediaDigest,rightsEvidenceDigest:'a'.repeat(64)}]},clips:[{assetId:'source',inMs:0,outMs:500},{assetId:'source',inMs:1000,outMs:1500}],assetDurations:[{tenantId,assetId:'source',mediaDigest,durationMs:2000}]}
 for(const [aspectRatio,w,h] of [['9:16',720,1280],['16:9',1280,720]]){
 input.project.aspectRatio=aspectRatio
 const outputPath=join(dir,'out-'+w+'.mp4')
 const result=renderReelOffline(input,{tenantId,resolveAsset:()=>source,outputPath})
 assert.equal(result.rendered,true);assert.equal(result.published,false);assert.equal(result.width,w);assert.equal(result.height,h);assert.ok(Math.abs(result.durationMs-1000)<=100);assert.equal(result.mediaDigest,createHash('sha256').update(readFileSync(outputPath)).digest('hex'))
 }
 input.project.assets[0].mediaDigest='b'.repeat(64);input.assetDurations[0].mediaDigest='b'.repeat(64)
 assert.throws(()=>renderReelOffline(input,{tenantId,resolveAsset:()=>source,outputPath:join(dir,'bad.mp4')}),/digest mismatch/)
 }finally{rmSync(dir,{recursive:true,force:true})}
})
