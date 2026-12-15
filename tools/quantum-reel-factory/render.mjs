import {execFileSync} from 'node:child_process';
import {readFileSync, writeFileSync, mkdtempSync, rmSync, existsSync} from 'node:fs';
import {resolve, join} from 'node:path';
import {tmpdir} from 'node:os';
export function validateProject(p) {
  if(p?.rightsReviewed!==true || p?.fictionalAdultReviewed!==true || p?.disclosure!=='AI-generated fictional performer') throw Error('Manual rights, adult character and disclosure review required');
  if(!Array.isArray(p.shots)||p.shots.length<1||p.shots.length>100) throw Error('Invalid shots');
  let seconds=0;
  for(const s of p.shots){if(!['image','video'].includes(s.kind)||typeof s.file!=='string'||!s.file||!Number.isInteger(s.seconds)||s.seconds<1||s.seconds>30) throw Error('Invalid shot');seconds+=s.seconds;}
  if(seconds>300) throw Error('Maximum 300 seconds');
  if(p.music!=null&&(typeof p.music!=='string'||!p.music)) throw Error('Invalid music');
  return seconds;
}
export function renderProject(p,output){
  const seconds=validateProject(p);output=resolve(output);if(existsSync(output))throw Error('Output already exists');
  const temp=mkdtempSync(join(tmpdir(),'reel-'));
  const run=(args)=>execFileSync('ffmpeg',['-nostdin','-hide_banner','-loglevel','error','-threads','2','-filter_threads','2',...args],{stdio:'pipe',timeout:300000});
  const input=(file)=>{const path=resolve(file);if(!existsSync(path))throw Error('Missing local media');return path;};
  try{
    const names=[];
    for(const [i,s] of p.shots.entries()){
      const name=String(i)+'.mp4';names.push(name);
      const src=input(s.file);const args=s.kind==='image'?['-loop','1','-framerate','30','-i',src]:['-stream_loop','-1','-i',src];
      run([...args,'-t',String(s.seconds),'-an','-vf','scale=720:1280:force_original_aspect_ratio=decrease,pad=720:1280:(ow-iw)/2:(oh-ih)/2,setsar=1,fps=30','-c:v','libx264','-threads','2','-preset','ultrafast','-pix_fmt','yuv420p',join(temp,name)]);
    }
    const list=join(temp,'list.txt');writeFileSync(list,names.map(n=>"file '"+n+"'").join('\n')+'\n');
    const audio=p.music?['-stream_loop','-1','-i',input(p.music)]:['-f','lavfi','-i','anullsrc=r=48000:cl=stereo'];
    run(['-f','concat','-safe','1','-i',list,...audio,'-map','0:v:0','-map','1:a:0','-t',String(seconds),'-c:v','copy','-c:a','aac','-metadata','comment='+p.disclosure,'-movflags','+faststart','-n',output]);
    return {seconds,output,paidGenerationCalls:0};
  }finally{rmSync(temp,{recursive:true,force:true});}
}
if(process.argv[1]&&resolve(process.argv[1])===resolve(new URL(import.meta.url).pathname)){
  if(process.argv.length!==4)throw Error('Usage: node render.mjs project.json output.mp4');
  console.log(JSON.stringify(renderProject(JSON.parse(readFileSync(process.argv[2],'utf8')),process.argv[3])));
}
