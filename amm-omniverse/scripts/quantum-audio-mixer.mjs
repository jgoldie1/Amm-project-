import {spawnSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {mkdtempSync,readFileSync,writeFileSync,rmSync,statSync,copyFileSync,constants} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {prepareReelProject} from '../api/_lib/quantum-reel-registry.js'
const sha=b=>createHash('sha256').update(b).digest('hex')
const integer=Number.isSafeInteger
function run(cmd,args){
 const r=spawnSync(cmd,args,{encoding:'utf8',timeout:120000,maxBuffer:1048576,stdio:['ignore','pipe','pipe']})
 if(r.error||r.status!==0)throw Error('Audio processing failed: '+cmd)
 return r.stdout
}
// Offline trusted worker only. Caller independently verifies rights and resolves
// local assets within an authorized workspace. No HTTP entry point or publication.
export function mixReelAudioOffline({project,tracks},{tenantId,resolveAsset,outputPath}={}){
 const reel=prepareReelProject(project,{tenantId})
 if(typeof resolveAsset!=='function'||typeof outputPath!=='string'||!outputPath.endsWith('.wav')||!Array.isArray(tracks)||tracks.length<1||tracks.length>8)throw new TypeError('Invalid mix configuration')
 const assets=new Map(reel.assets.map(a=>[a.assetId,a]))
 const normalized=tracks.map(t=>{
  const a=assets.get(t?.assetId)
  if(!a||a.kind!=='audio'||!['dialogue','music','effects'].includes(t.role)||!integer(t.inMs)||!integer(t.outMs)||!integer(t.startMs)||t.inMs<0||t.outMs<=t.inMs||t.startMs<0||t.startMs+t.outMs-t.inMs>reel.durationMs||typeof t.gainDb!=='number'||!Number.isFinite(t.gainDb)||t.gainDb< -60||t.gainDb>0)throw new TypeError('Invalid audio track')
  return {assetId:t.assetId,mediaDigest:a.mediaDigest,role:t.role,inMs:t.inMs,outMs:t.outMs,startMs:t.startMs,gainDb:t.gainDb}
 })
 const dir=mkdtempSync(join(tmpdir(),'tryamm-audio-'))
 try{
  const inputs=[],filters=[]
  for(const [i,t] of normalized.entries()){
   const source=resolveAsset(t.assetId)
   if(typeof source!=='string'||!statSync(source).isFile()||statSync(source).size>100*1024*1024)throw Error('Invalid local audio asset')
   const bytes=readFileSync(source)
   if(sha(bytes)!==t.mediaDigest)throw Error('Source audio digest mismatch')
   const local=join(dir,'audio-'+i);writeFileSync(local,bytes)
   const probe=JSON.parse(run('ffprobe',['-v','error','-protocol_whitelist','file','-show_format','-show_streams','-of','json',local]))
   if(!probe.streams.some(s=>s.codec_type==='audio')||!Number.isFinite(Number(probe.format.duration))||Number(probe.format.duration)*1000+1<t.outMs)throw Error('Invalid source audio duration')
   inputs.push('-protocol_whitelist','file','-i',local)
   filters.push('['+i+':a:0]atrim=start='+t.inMs/1000+':end='+t.outMs/1000+',asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume='+t.gainDb+'dB,adelay='+t.startMs+':all=1,apad,atrim=duration='+reel.durationMs/1000+'[a'+i+']')
  }
  filters.push(normalized.map((_,i)=>'[a'+i+']').join('')+'amix=inputs='+normalized.length+':duration=longest:normalize=0,alimiter=limit=0.90:level=0:latency=1[mix]')
  const result=join(dir,'mix.wav')
  run('ffmpeg',['-nostdin','-v','error',...inputs,'-filter_complex',filters.join(';'),'-map','[mix]','-t',String(reel.durationMs/1000),'-c:a','pcm_s16le','-ar','48000','-ac','2',result])
  const info=JSON.parse(run('ffprobe',['-v','error','-show_format','-show_streams','-of','json',result]))
  const audio=info.streams.find(s=>s.codec_type==='audio'),durationMs=Math.round(Number(info.format.duration)*1000)
  if(!audio||Number(audio.sample_rate)!==48000||audio.channels!==2||!Number.isFinite(durationMs)||Math.abs(durationMs-reel.durationMs)>30)throw Error('Audio output validation failed')
  run('ffmpeg',['-nostdin','-v','error','-xerror','-i',result,'-f','null','-'])
  const bytes=readFileSync(result);copyFileSync(result,outputPath,constants.COPYFILE_EXCL)
  return {rendered:true,published:false,mediaDigest:sha(bytes),mixDigest:sha(JSON.stringify(['tryamm-audio-v1',reel.manifestDigest,normalized])),durationMs,sampleRate:48000,channels:2,bytes:bytes.length}
 }finally{rmSync(dir,{recursive:true,force:true})}
}
