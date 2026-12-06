import test from 'node:test'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {mkdtempSync,readFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {renderDigitalFxOffline,RENDERABLE_FX} from '../scripts/quantum-digital-fx.mjs'
import {assembleVerifiedScenesOffline} from '../scripts/quantum-film-assembly.mjs'
import {prepareHoloPlacement} from '../api/_lib/quantum-holo-placement.js'
const digest=p=>createHash('sha256').update(readFileSync(p)).digest('hex')
test('real digital effects and two-scene audiovisual assembly',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'tryamm-production-test-'))
 try{
 const source=join(dir,'source.mp4')
 const r=spawnSync('ffmpeg',['-nostdin','-v','error','-f','lavfi','-i','testsrc2=size=1280x720:rate=30','-f','lavfi','-i','sine=frequency=440:sample_rate=48000','-t','1','-c:v','libx264','-threads','2','-pix_fmt','yuv420p','-c:a','aac','-ar','48000','-ac','2',source])
 assert.equal(r.status,0)
 for(const preset of RENDERABLE_FX){
 const outputPath=join(dir,preset+'.mp4')
 const fx=renderDigitalFxOffline({sourcePath:source,sourceDigest:digest(source),preset,outputPath})
 assert.equal(fx.rendered,true);assert.equal(fx.published,false);assert.equal(fx.mediaDigest,digest(outputPath));assert.notEqual(fx.mediaDigest,digest(source))
 }
 assert.throws(()=>renderDigitalFxOffline({sourcePath:source,sourceDigest:digest(source),preset:'arbitrary',outputPath:join(dir,'bad.mp4')}),TypeError)
 const scenes=['a','b'].map(sceneId=>({sceneId,durationMs:1000,outputDigest:digest(source)}))
 const outputPath=join(dir,'joined.mp4')
 const assembled=await assembleVerifiedScenesOffline({scenes,resolveScene:()=>source,outputPath,aspectRatio:'16:9'})
 assert.equal(assembled.sceneCount,2);assert.ok(Math.abs(assembled.durationMs-2000)<=200);assert.equal(assembled.mediaDigest,digest(outputPath));assert.equal(assembled.published,false)
 scenes[0].outputDigest='b'.repeat(64)
 await assert.rejects(assembleVerifiedScenesOffline({scenes,resolveScene:()=>source,outputPath:join(dir,'bad.mp4'),aspectRatio:'16:9'}),/digest mismatch/)
 }finally{rmSync(dir,{recursive:true,force:true})}
})
const fixture=()=>{const tenantId='studio',campaignId='campaign',brandId='brand',placementId='placement',contentId='film',assetDigest='a'.repeat(64);return {campaign:{tenantId,campaignId,brandId,active:true,startsMs:100,endsMs:1000,allowedProducts:['product'],allowedSurfaces:['xr-display']},placement:{tenantId,campaignId,brandId,placementId,contentId,productId:'product',surface:'xr-display',assetDigest,rightsEvidenceDigest:assetDigest,disclosure:'Sponsored',nonXrFallback:true},review:{tenantId,campaignId,placementId,contentId,assetDigest,audience:'general',editorialApproved:true,consentActive:true,categoryApproved:true,evidenceDigest:assetDigest,expiresMs:900}}}
test('placement draft requires active scoped consent and never creates payment',()=>{
 const options={tenantId:'studio',nowMs:500},r=prepareHoloPlacement(fixture(),options)
 assert.equal(r.eligibleForIntegrationReview,true);assert.equal(r.published,false);assert.equal(r.payable,false)
 for(const mutate of [f=>f.review.audience='youth',f=>f.review.consentActive=false,f=>f.placement.nonXrFallback=false,f=>f.campaign.endsMs=500,f=>f.placement.brandId='other',f=>f.review.assetDigest='b'.repeat(64)]){
 const f=fixture();mutate(f);assert.throws(()=>prepareHoloPlacement(f,options),TypeError)
 }
})
