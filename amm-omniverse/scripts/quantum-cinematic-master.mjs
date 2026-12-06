import {spawnSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {mkdtempSync,readFileSync,rmSync,copyFileSync,constants} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {renderReelOffline} from './quantum-reel-render.mjs'
import {mixReelAudioOffline} from './quantum-audio-mixer.mjs'
const sha=b=>createHash('sha256').update(b).digest('hex')
function run(cmd,args){
 const r=spawnSync(cmd,args,{encoding:'utf8',timeout:120000,maxBuffer:1048576,stdio:['ignore','pipe','pipe']})
 if(r.error||r.status!==0)throw Error('Cinematic processing failed: '+cmd)
 return r.stdout
}
// Trusted offline worker. Asset authorization and rights verification belong to the caller.
// Effects are bounded digital post-processing presets, not physical stunt instructions.
const effects=Object.freeze({none:'null','cinematic-warm':'eq=contrast=1.08:saturation=1.12','monochrome':'hue=s=0','dream':'gblur=sigma=1.2','soft-glow':'eq=brightness=0.025:contrast=1.04'})
export const CINEMATIC_PRESETS=Object.freeze(Object.keys(effects))
export function masterCinematicOffline({edit,tracks,preset='none'},{tenantId,resolveAsset,outputPath}={}){
 if(!edit||!CINEMATIC_PRESETS.includes(preset)||typeof outputPath!=='string'||!outputPath.endsWith('.mp4'))throw new TypeError('Invalid cinematic master configuration')
 const dir=mkdtempSync(join(tmpdir(),'tryamm-master-'))
 try{
  const videoPath=join(dir,'video.mp4'),audioPath=join(dir,'audio.wav'),result=join(dir,'master.mp4')
  const video=renderReelOffline(edit,{tenantId,resolveAsset,outputPath:videoPath})
  const audio=mixReelAudioOffline({project:edit.project,tracks},{tenantId,resolveAsset,outputPath:audioPath})
  const durationMs=edit.project.durationMs
  if(Math.abs(video.durationMs-audio.durationMs)>Math.max(100,edit.clips.length*34))throw Error('Audio/video duration mismatch')
  run('ffmpeg',['-nostdin','-v','error','-protocol_whitelist','file','-i',videoPath,'-protocol_whitelist','file','-i',audioPath,'-map','0:v:0','-map','1:a:0','-vf',effects[preset],'-c:v','libx264','-threads','2','-pix_fmt','yuv420p','-preset','fast','-c:a','aac','-b:a','192k','-t',String(durationMs/1000),'-movflags','+faststart',result])
  const info=JSON.parse(run('ffprobe',['-v','error','-show_format','-show_streams','-of','json',result]))
  const v=info.streams.find(s=>s.codec_type==='video'),a=info.streams.find(s=>s.codec_type==='audio')
  const actual=Math.round(Number(info.format.duration)*1000)
  if(!v||!a||v.width!==video.width||v.height!==video.height||a.channels!==2||Number(a.sample_rate)!==48000||!Number.isFinite(actual)||Math.abs(actual-durationMs)>100)throw Error('Cinematic output validation failed')
  run('ffmpeg',['-nostdin','-v','error','-xerror','-i',result,'-f','null','-'])
  const bytes=readFileSync(result)
  copyFileSync(result,outputPath,constants.COPYFILE_EXCL)
  return {rendered:true,published:false,audioIncluded:true,preset,durationMs:actual,width:v.width,height:v.height,mediaDigest:sha(bytes),masterDigest:sha(JSON.stringify(['tryamm-master-v1',video.editDigest,audio.mixDigest,preset])),bytes:bytes.length}
 }finally{rmSync(dir,{recursive:true,force:true})}
}
