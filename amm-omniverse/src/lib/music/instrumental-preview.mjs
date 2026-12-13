import {encodeWav,normalizePCM} from './audio-master.mjs';
// Original procedural instrumental demo, not a trained AI model.
export function renderInstrumental({bpm=100,root=60,bars=4}={}){
 if(!Number.isFinite(bpm)||bpm<60||bpm>180||!Number.isInteger(root)||root<48||root>72||!Number.isInteger(bars)||bars<1||bars>16)throw new Error('Invalid arrangement');
 const rate=22050,beat=60/bpm,n=Math.ceil(bars*4*beat*rate);
 const tracks=Array.from({length:4},()=>new Float32Array(n));
 const hz=m=>440*2**((m-69)/12);
 for(let i=0;i<n;i++){
 const t=i/rate,b=Math.floor(t/beat),u=t-b*beat,bar=Math.floor(b/4),chord=[0,5,9,7][bar%4],minor=bar%4===2;
 const env=Math.min(1,u/.015)*Math.exp(-u*4);
 const tone=(m)=>Math.sin(2*Math.PI*hz(m)*u);
 tracks[0][i]=.12*env*(tone(root+chord)+tone(root+chord+(minor?3:4))+tone(root+chord+7));
 tracks[1][i]=.22*env*tone(root+chord-24);
 tracks[2][i]=.24*Math.exp(-u*22)*Math.sin(2*Math.PI*(48*u+4*(1-Math.exp(-u*30))));
 tracks[3][i]=.12*env*tone(root+chord+[12,7,4,7][b%4]);
 }
 const mix=Float32Array.from(tracks[0],(_,i)=>tracks.reduce((s,c)=>s+c[i],0));
 return {sampleRate:rate,tracks,wav:encodeWav(normalizePCM([mix]),rate)};
}
