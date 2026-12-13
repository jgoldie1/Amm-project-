import {spawnSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {mkdtempSync,readFileSync,writeFileSync,statSync,copyFileSync,constants,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
const sha=b=>createHash('sha256').update(b).digest('hex')
const filters=Object.freeze({letterbox:'drawbox=x=0:y=0:w=iw:h=ih/10:color=black:t=fill,drawbox=x=0:y=ih-ih/10:w=iw:h=ih/10:color=black:t=fill','cool-tone':'colorbalance=bs=.15:rs=-.08','soft-focus':'gblur=sigma=2','vignette':'vignette=PI/5'})
export const RENDERABLE_FX=Object.freeze(Object.keys(filters))
function run(cmd,args){const r=spawnSync(cmd,args,{encoding:'utf8',timeout:120000,maxBuffer:1048576,stdio:['ignore','pipe','pipe']});if(r.error||r.status!==0)throw Error('FX processing failed');return r.stdout}
// Trusted offline media worker, bounded fixed effects only.
export function renderDigitalFxOffline({sourcePath,sourceDigest,preset,outputPath}){
 if(!RENDERABLE_FX.includes(preset)||typeof sourcePath!=='string'||typeof outputPath!=='string'||!outputPath.endsWith('.mp4')||!statSync(sourcePath).isFile()||statSync(sourcePath).size>100*1024*1024)throw new TypeError('Invalid FX job')
 const bytes=readFileSync(sourcePath);if(sha(bytes)!==sourceDigest)throw Error('FX input digest mismatch')
 const dir=mkdtempSync(join(tmpdir(),'tryamm-fx-'))
 try{
 const local=join(dir,'source.mp4'),result=join(dir,'result.mp4');writeFileSync(local,bytes)
 const probe=p=>JSON.parse(run('ffprobe',['-v','error','-protocol_whitelist','file','-show_format','-show_streams','-of','json',p]))
 const before=probe(local),v=before.streams.find(s=>s.codec_type==='video'),duration=Number(before.format.duration)
 if(!v||!Number.isFinite(duration)||duration<=0||duration>300.1||v.width>1920||v.height>1920)throw Error('FX input out of bounds')
 run('ffmpeg',['-nostdin','-v','error','-protocol_whitelist','file','-i',local,'-map','0:v:0','-map','0:a:0?','-vf',filters[preset],'-c:v','libx264','-threads','2','-pix_fmt','yuv420p','-c:a','aac','-movflags','+faststart',result])
 const after=probe(result),out=after.streams.find(s=>s.codec_type==='video')
 if(!out||out.width!==v.width||out.height!==v.height||!Number.isFinite(Number(after.format.duration))||Math.abs(Number(after.format.duration)-duration)>.12||before.streams.some(s=>s.codec_type==='audio')!==after.streams.some(s=>s.codec_type==='audio'))throw Error('FX output invalid')
 run('ffmpeg',['-nostdin','-v','error','-xerror','-i',result,'-f','null','-'])
 const rendered=readFileSync(result);copyFileSync(result,outputPath,constants.COPYFILE_EXCL)
 return {rendered:true,published:false,preset,mediaDigest:sha(rendered),bytes:rendered.length}
 }finally{rmSync(dir,{recursive:true,force:true})}
}
