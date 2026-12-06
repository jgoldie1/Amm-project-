import {spawnSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {mkdtempSync,readFileSync,writeFileSync,rmSync,statSync,copyFileSync,constants} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {prepareEntertainmentEdit} from '../api/_lib/quantum-holosoap.js'
const sha=b=>createHash('sha256').update(b).digest('hex')
function run(cmd,args){
 const r=spawnSync(cmd,args,{encoding:'utf8',timeout:120000,maxBuffer:1048576,stdio:['ignore','pipe','pipe']})
 if(r.error||r.status!==0)throw Error('Media processing failed: '+cmd)
 return r.stdout
}
// Offline trusted-worker prototype. Local paths must be supplied by an authorized
// asset resolver, never directly by an untrusted HTTP request. No remote URLs.
export function renderReelOffline(input,{tenantId,resolveAsset,outputPath}={}){
 const plan=prepareEntertainmentEdit(input,{tenantId})
 if(typeof resolveAsset!=='function'||typeof outputPath!=='string'||!outputPath.endsWith('.mp4'))throw new TypeError('Invalid offline render configuration')
 if(plan.timeline.length>20)throw new TypeError('Prototype clip limit exceeded')
 const dir=mkdtempSync(join(tmpdir(),'tryamm-render-'))
 const [w,h]=plan.aspectRatio==='9:16'?[720,1280]:[1280,720]
 try{
  const parts=[]
  for(const [i,c] of plan.timeline.entries()){
   const source=resolveAsset(c.assetId)
   if(typeof source!=='string'||!statSync(source).isFile()||statSync(source).size>100*1024*1024)throw Error('Invalid local source asset')
   const bytes=readFileSync(source)
   if(sha(bytes)!==c.mediaDigest)throw Error('Source media digest mismatch')
   const local=join(dir,'input-'+i),part=join(dir,'part-'+i+'.mp4')
   writeFileSync(local,bytes)
   const probe=JSON.parse(run('ffprobe',['-v','error','-protocol_whitelist','file','-show_format','-show_streams','-of','json',local]))
   if(!probe.streams.some(s=>s.codec_type==='video')||!Number.isFinite(Number(probe.format.duration))||Number(probe.format.duration)*1000+1<c.outMs)throw Error('Invalid source duration')
   run('ffmpeg',['-nostdin','-v','error','-protocol_whitelist','file','-ss',String(c.inMs/1000),'-i',local,'-t',String((c.outMs-c.inMs)/1000),'-map','0:v:0','-an','-sn','-dn','-vf','scale='+w+':'+h+':force_original_aspect_ratio=decrease,pad='+w+':'+h+':(ow-iw)/2:(oh-ih)/2,setsar=1,fps=30','-c:v','libx264','-threads','2','-pix_fmt','yuv420p','-preset','fast',part])
   parts.push('part-'+i+'.mp4')
  }
  const list=join(dir,'concat.txt'),result=join(dir,'output.mp4')
  writeFileSync(list,parts.map(p=>"file '"+p+"'").join('\n'))
  run('ffmpeg',['-nostdin','-v','error','-protocol_whitelist','file','-f','concat','-safe','1','-i',list,'-c','copy','-movflags','+faststart',result])
  const info=JSON.parse(run('ffprobe',['-v','error','-show_streams','-show_format','-of','json',result]))
  const video=info.streams.find(s=>s.codec_type==='video'),durationMs=Math.round(Number(info.format.duration)*1000)
  if(!video||video.width!==w||video.height!==h||!Number.isFinite(durationMs)||Math.abs(durationMs-plan.durationMs)>Math.max(100,plan.timeline.length*34))throw Error('Output validation failed')
  run('ffmpeg',['-nostdin','-v','error','-xerror','-i',result,'-f','null','-'])
  const bytes=readFileSync(result)
  copyFileSync(result,outputPath,constants.COPYFILE_EXCL)
  return {rendered:true,published:false,editDigest:plan.editDigest,mediaDigest:sha(bytes),durationMs,width:w,height:h,bytes:bytes.length,audioIncluded:false}
 }finally{rmSync(dir,{recursive:true,force:true})}
}
