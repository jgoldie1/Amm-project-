import {execFileSync} from 'node:child_process';
import {readFileSync, writeFileSync, mkdtempSync, rmSync, existsSync, statSync, linkSync, realpathSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve, join, dirname, extname} from 'node:path';
export function validateProject(p) {
  if(p?.rightsReviewed!==true || p?.fictionalAdultReviewed!==true || p?.disclosure!=='AI-generated fictional performer') throw Error('Manual rights, adult character and disclosure review required');
  if(!Array.isArray(p.shots)||p.shots.length<1||p.shots.length>100) throw Error('Invalid shots');
  let seconds=0;
  for(const s of p.shots){if(!s||!['image','video'].includes(s.kind)||typeof s.file!=='string'||!s.file||!Number.isInteger(s.seconds)||s.seconds<1||s.seconds>30) throw Error('Invalid shot');seconds+=s.seconds;}
  if(seconds>300) throw Error('Maximum 300 seconds');
  if(p.music!=null&&(typeof p.music!=='string'||!p.music)) throw Error('Invalid music');
  return seconds;
}
export function renderProject(p,output){
  const seconds=validateProject(p);output=resolve(output);if(extname(output).toLowerCase()!=='.mp4')throw Error('Output must be MP4');if(existsSync(output))throw Error('Output already exists');
  const temp=mkdtempSync(join(dirname(output),'.reel-'));
  const deadline=Date.now()+300000;
  const run=(args)=>execFileSync('ffmpeg',['-nostdin','-hide_banner','-loglevel','error','-threads','2','-filter_threads','2',...args],{stdio:'pipe',timeout:Math.max(1,deadline-Date.now()),maxBuffer:1024*1024});
  const input=(file,kind)=>{const path=realpathSync(resolve(file));const st=statSync(path);const allowed={image:['.png','.jpg','.jpeg','.webp'],video:['.mp4','.mov','.webm'],audio:['.wav','.mp3','.m4a','.aac','.flac']}[kind];if(!st.isFile()||st.size<1||st.size>100*1024*1024||!allowed.includes(extname(path).toLowerCase()))throw Error('Unsupported local media or size exceeds 100 MiB');return path;};
  try{
    const names=[];
    for(const [i,s] of p.shots.entries()){
      const name=String(i)+'.mp4';names.push(name);
      const src=input(s.file,s.kind);const args=s.kind==='image'?['-protocol_whitelist','file,pipe','-loop','1','-framerate','30','-i',src]:['-protocol_whitelist','file,pipe','-stream_loop','-1','-i',src];
      run([...args,'-t',String(s.seconds),'-an','-vf','scale=720:1280:force_original_aspect_ratio=decrease,pad=720:1280:(ow-iw)/2:(oh-ih)/2,setsar=1,fps=30,drawtext=text=AI-generated fictional performer:fontcolor=white:fontsize=24:box=1:boxcolor=black@0.8:x=16:y=h-th-20','-c:v','libx264','-threads','2','-preset','ultrafast','-pix_fmt','yuv420p',join(temp,name)]);
    }
    const list=join(temp,'list.txt');writeFileSync(list,names.map(n=>"file '"+n+"'").join('\n')+'\n');
    const audio=p.music?['-protocol_whitelist','file,pipe','-stream_loop','-1','-i',input(p.music,'audio')]:['-f','lavfi','-i','anullsrc=r=48000:cl=stereo'];
    run(['-f','concat','-safe','1','-i',list,...audio,'-map','0:v:0','-map','1:a:0','-t',String(seconds),'-c:v','copy','-c:a','aac','-metadata','comment='+p.disclosure,'-movflags','+faststart','-n',join(temp,'result.mp4')]);
    const probe=JSON.parse(execFileSync('ffprobe',['-v','error','-show_streams','-show_format','-of','json',join(temp,'result.mp4')],{encoding:'utf8',timeout:Math.max(1,deadline-Date.now()),maxBuffer:1024*1024}));
    const v=probe.streams.find(s=>s.codec_type==='video');const a=probe.streams.find(s=>s.codec_type==='audio');if(!v||v.width!==720||v.height!==1280||v.codec_name!=='h264'||a?.codec_name!=='aac'||!Number.isFinite(Number(probe.format.duration))||Math.abs(Number(probe.format.duration)-seconds)>0.15)throw Error('Output verification failed');
    linkSync(join(temp,'result.mp4'),output);
    return {seconds,output,paidGenerationCalls:0};
  }finally{rmSync(temp,{recursive:true,force:true});}
}
if(process.argv[1]&&resolve(process.argv[1])===resolve(fileURLToPath(import.meta.url))){
  if(process.argv.length!==4)throw Error('Usage: node render.mjs project.json output.mp4');
  console.log(JSON.stringify(renderProject(JSON.parse(readFileSync(process.argv[2],'utf8')),process.argv[3])));
}
