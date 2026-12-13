import {encodeWav,normalizePCM} from './audio-master.mjs';
import {getGenreArrangement} from './genre-arrangements.mjs';
const intervals={maj:[0,4,7],min:[0,3,7],maj7:[0,4,7,11],min7:[0,3,7,10],dom7:[0,4,7,10],power:[0,7,12]};
const drums={
 backbeat:['10001000','00100010','10101010'],
 trap:['10010010','00001000','11111111'],
 rock:['10101010','00100010','11111111'],
 brush:['10001000','00100010','10110101'],
 four:['10101010','00100010','01010101'],
 syncopated:['10010010','00100100','11101011'],
 'one-drop':['00001000','00001000','01010101'],
 clave:['10010010','00101001','10110101'],
 cinematic:['10000000','00001000','10001000']
};
const hz=m=>440*2**((m-69)/12);
const wave=(phase,timbre)=>{
 const s=Math.sin(phase);
 switch(timbre){
  case 'bright':return .65*s+.22*Math.sin(phase*2)+.13*Math.sin(phase*3);
  case 'pluck':return .8*s+.2*Math.sin(phase*3);
  case 'keys':return .82*s+.18*Math.sin(phase*2);
  case 'synth':return .65*s+.23*Math.sin(phase*3)+.12*Math.sin(phase*5);
  case 'pad':return .8*s+.2*Math.sin(phase*1.003);
  default:return s;
 }
};
// Deterministic original four-stem sketches, not a trained AI model.
export function renderInstrumental({bpm,root=60,bars=4,genre='gospel'}={}){
 const profile=getGenreArrangement(genre);
 bpm=bpm===undefined?profile.tempo:bpm;
 if(!Number.isFinite(bpm)||bpm<60||bpm>180||!Number.isInteger(root)||root<48||root>72||!Number.isInteger(bars)||bars<1||bars>16)throw Error('Invalid arrangement');
 const rate=22050,beat=60/bpm,n=Math.ceil(bars*4*beat*rate);
 const tracks=Array.from({length:4},()=>new Float32Array(n));
 const [kick,snare,hat]=drums[profile.drums];
 // Build each eighth-note event once; no arbitrary code, samples or network dependencies.
 for(let step=0;step<bars*8;step++){
  const s=step%8,bar=Math.floor(step/8),idx=bar%profile.chords.length;
  const start=step*beat/2+(s%2?profile.swing*beat/2:0);
  const end=(step+1)*beat/2+((s+1)%2?profile.swing*beat/2:0);
  const first=Math.round(start*rate),last=Math.min(n,Math.round(end*rate));
  const chord=root+profile.chords[idx],notes=intervals[profile.quality[idx]].map(x=>hz(chord+x));
  const bassHz=hz(chord-24+(s%4===3?7:0)),leadHz=hz(chord+profile.lead[s]);
  const length=Math.max(1,last-first)/rate;
  const decay=profile.timbre==='pad'?1.5:profile.timbre==='pluck'?8:4;
  for(let i=first;i<last;i++){
   const t=(i-first)/rate,attack=Math.min(1,t/.008),release=Math.min(1,(last-i)/rate/.008);
   const env=attack*release*Math.exp(-t*decay);
   if(profile.groove[s]==='1'){
    let value=0;
    for(const f of notes)value+=wave(2*Math.PI*f*t,profile.timbre);
    tracks[0][i]=.26*env*value/notes.length;
   }
   if(profile.bass[s]==='1')tracks[1][i]=.19*attack*release*Math.exp(-t*3)*Math.sin(2*Math.PI*bassHz*t);
   // Seeded-by-sample noise ensures reproducible percussion.
   const noise=((Math.imul(i+1,1664525)+1013904223)>>>0)/2147483648-1;
   let percussion=0;
   if(kick[s]==='1')percussion+=.23*Math.exp(-t*24)*Math.sin(2*Math.PI*(48*t+4*(1-Math.exp(-t*30))));
   if(snare[s]==='1')percussion+=.12*Math.exp(-t*25)*(.65*noise+.35*Math.sin(2*Math.PI*180*t));
   if(hat[s]==='1')percussion+=.065*Math.exp(-t*65)*(noise-(i%2?.4:-.4));
   tracks[2][i]=percussion*attack*release;
   tracks[3][i]=.13*env*wave(2*Math.PI*leadHz*t,profile.timbre)*Math.min(1,length/.03);
  }
 }
 const mix=Float32Array.from(tracks[0],(_,i)=>tracks.reduce((sum,c)=>sum+c[i],0));
 return {sampleRate:rate,tracks,genre,bpm,wav:encodeWav(normalizePCM([mix]),rate)};
}
