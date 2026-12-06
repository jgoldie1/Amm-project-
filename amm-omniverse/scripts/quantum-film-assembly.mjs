import {spawnSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {mkdtempSync,readFileSync,writeFileSync,statSync,copyFileSync,constants,rmSync,createReadStream} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {prepareFeatureFilm,inspectFeatureCheckpoints} from '../api/_lib/quantum-feature-film.js'
function run(cmd,args,timeout=120000){const r=spawnSync(cmd,args,{encoding:'utf8',timeout,maxBuffer:1048576,stdio:['ignore','pipe','pipe']});if(r.error||r.status!==0)throw Error('Film assembly processing failed');return r.stdout}
async function sha(path){const h=createHash('sha256');for await(const b of createReadStream(path))h.update(b);return h.digest('hex')}
function probe(path){return JSON.parse(run('ffprobe',['-v','error','-protocol_whitelist','file','-show_streams','-show_format','-of','json',path]))}
function signature(info){const v=info.streams[0],a=info.streams[1];if(info.streams.length!==2||v?.codec_type!=='video'||a?.codec_type!=='audio'||v.codec_name!=='h264'||a.codec_name!=='aac'||v.pix_fmt!=='yuv420p'||v.r_frame_rate!=='30/1'||a.sample_rate!=='48000'||a.channels!==2)throw Error('Unsupported scene media profile');return JSON.stringify([v.width,v.height,v.profile,v.level,v.time_base,v.r_frame_rate,v.pix_fmt,v.sample_aspect_ratio,a.profile,a.sample_rate,a.channels,a.channel_layout,a.time_base])}
// Trusted offline worker. Caller independently verifies rights and signed evidence,
// resolves authorized local files, and provides isolated bounded storage.
export async function assembleVerifiedScenesOffline({scenes,resolveScene,outputPath,aspectRatio}){
 if(!Array.isArray(scenes)||scenes.length<1||scenes.length>1200||typeof resolveScene!=='function'||typeof outputPath!=='string'||!outputPath.endsWith('.mp4')||!['16:9','9:16'].includes(aspectRatio))throw new TypeError('Invalid assembly configuration')
 const ids=new Set();let expected=0
 for(const s of scenes){if(!s||typeof s.sceneId!=='string'||!/^[a-zA-Z0-9_-]{1,80}$/.test(s.sceneId)||ids.has(s.sceneId)||!Number.isSafeInteger(s.durationMs)||s.durationMs<1||s.durationMs>300000||typeof s.outputDigest!=='string'||!/^[a-f0-9]{64}$/.test(s.outputDigest))throw new TypeError('Invalid scene reference');ids.add(s.sceneId);expected+=s.durationMs}
 if(expected>10800000)throw new TypeError('Film too long')
 const dir=mkdtempSync(join(tmpdir(),'tryamm-film-'))
 try{
 const parts=[];let profile,totalBytes=0
 for(const [i,s] of scenes.entries()){
  const source=resolveScene(s.sceneId)
  if(typeof source!=='string'||!statSync(source).isFile())throw Error('Invalid local scene')
  const size=statSync(source).size;totalBytes+=size
  if(size>512*1024**2||totalBytes>16*1024**3)throw Error('Assembly storage limit exceeded')
  const name='scene-'+i+'.mp4',local=join(dir,name);copyFileSync(source,local,constants.COPYFILE_EXCL)
  if(await sha(local)!==s.outputDigest)throw Error('Scene digest mismatch')
  const info=probe(local),sig=signature(info),v=info.streams[0],duration=Number(info.format.duration)*1000
  const [w,h]=aspectRatio==='16:9'?[1280,720]:[720,1280]
  if(v.width!==w||v.height!==h||!Number.isFinite(duration)||Math.abs(duration-s.durationMs)>100||profile&&profile!==sig)throw Error('Scene profile or duration mismatch')
  profile=sig
  run('ffmpeg',['-nostdin','-v','error','-xerror','-protocol_whitelist','file','-i',local,'-f','null','-'])
  parts.push(name)
 }
 const list=join(dir,'concat.txt'),result=join(dir,'film.mp4')
 writeFileSync(list,parts.map(p=>"file '"+p+"'").join('\n'))
 run('ffmpeg',['-nostdin','-v','error','-protocol_whitelist','file','-f','concat','-safe','1','-i',list,'-c','copy','-movflags','+faststart',result],600000)
 const info=probe(result),durationMs=Math.round(Number(info.format.duration)*1000)
 if(signature(info)!==profile||!Number.isFinite(durationMs)||Math.abs(durationMs-expected)>Math.max(100,scenes.length*100))throw Error('Film output mismatch')
 run('ffmpeg',['-nostdin','-v','error','-xerror','-i',result,'-f','null','-'],1800000)
 const mediaDigest=await sha(result);copyFileSync(result,outputPath,constants.COPYFILE_EXCL)
 return {rendered:true,published:false,mediaDigest,durationMs,sceneCount:scenes.length,bytes:statSync(result).size}
 }finally{rmSync(dir,{recursive:true,force:true})}
}
export async function assembleFeatureFilmOffline(input,checkpoints,{tenantId,resolveScene,outputPath}={}){
 const film=prepareFeatureFilm(input,{tenantId}),review=inspectFeatureCheckpoints(input,checkpoints,{tenantId})
 if(!review.allCheckpointReferencesPresent)throw Error('Missing scene checkpoints')
 const byId=new Map(checkpoints.map(c=>[c.sceneId,c]))
 const result=await assembleVerifiedScenesOffline({scenes:film.scenes.map(s=>({sceneId:s.sceneId,durationMs:s.durationMs,outputDigest:byId.get(s.sceneId).outputDigest})),resolveScene,outputPath,aspectRatio:film.aspectRatio})
 return {...result,filmDigest:film.filmDigest,requiresHumanPublicationReview:true}
}
