import {execFileSync} from 'node:child_process';
import {readFileSync, writeFileSync, mkdtempSync, rmSync, existsSync, statSync, linkSync} from 'node:fs';
import {resolve, join, dirname, extname} from 'node:path';
import {fileURLToPath} from 'node:url';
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
  const run=(args)=>{const left=deadline-Date.now();if(left<=0)throw Error('Render time limit reached');return execFileSync('ffmpeg',['-nostdin','-hide_banner','-loglevel','error','-threads','2','-filter_threads','2',...args],{stdio:'pipe',timeout:left});};
  const input=(file,kind)=>{const path=resolve(file);const extensions={image:['.png','.jpg','.jpeg','.webp'],video:['.mp4','.mov','.m4v','.webm'],audio:['.wav','.mp3','.m4a','.aac','.flac','.ogg']};if(!extensions[kind].includes(extname(path).toLowerCase())||!existsSync(path))throw Error('Missing or unsupported local media');const st=statSync(path);if(!st.isFile()||st.size>250*1024*1024||!st.size)throw Error('Media must be a regular nonempty file at most 250 MiB');return path;};
  try{
    const names=[];
    for(const [i,s] of p.shots.entries()){
      const name=String(i)+'.mp4';names.push(name);
      const src=input(s.file,s.kind);const args=s.kind==='image'?['-loop','1','-framerate','30','-protocol_whitelist','file','-i',src]:['-stream_loop','-1','-protocol_whitelist','file','-i',src];
      run([...args,'-t',String(s.seconds),'-an','-vf','scale=720:1280:force_original_aspect_ratio=decrease,pad=720:1280:(ow-iw)/2:(oh-ih)/2,setsar=1,fps=30,drawtext=text=AI-generated fictional performer:fontcolor=white:fontsize=22:box=1:boxcolor=black@0.8:boxborderw=8:x=(w-tw)/2:y=h-th-30','-c:v','libx264','-threads','2','-preset','ultrafast','-pix_fmt','yuv420p',join(temp,name)]);
    }
    const list=join(temp,'list.txt');writeFileSync(list,names.map(n=>"file '"+n+"'").join('\n')+'\n');
    const audio=p.music?['-stream_loop','-1','-protocol_whitelist','file','-i',input(p.music,'audio')]:['-f','lavfi','-i','anullsrc=r=48000:cl=stereo'];
    run(['-f','concat','-safe','1','-protocol_whitelist','file','-i',list,...audio,'-map','0:v:0','-map','1:a:0','-t',String(seconds),'-c:v','copy','-c:a','aac','-metadata','comment='+p.disclosure,'-movflags','+faststart','-n',join(temp,'complete.mp4')]);
    linkSync(join(temp,'complete.mp4'),output);
    return {seconds,output,paidGenerationCalls:0};
  }finally{rmSync(temp,{recursive:true,force:true});}
}
if(process.argv[1]&&resolve(process.argv[1])===resolve(fileURLToPath(import.meta.url))){
  if(process.argv.length!==4)throw Error('Usage: node render.mjs project.json output.mp4');
  console.log(JSON.stringify(renderProject(JSON.parse(readFileSync(process.argv[2],'utf8')),process.argv[3])));
}
