// Monophonic pitch estimate for a voiced PCM frame, not pitch correction.
export function analyzeVocalPitch(samples,sampleRate){
 if(!(samples instanceof Float32Array)||samples.length<512||samples.length>16384||!Number.isFinite(sampleRate)||sampleRate<8000||sampleRate>96000||samples.some(x=>!Number.isFinite(x)))throw new Error('Invalid vocal frame');
 const mean=samples.reduce((a,b)=>a+b,0)/samples.length;
 const x=Float32Array.from(samples,v=>v-mean);
 const rms=Math.sqrt(x.reduce((a,b)=>a+b*b,0)/x.length);
 if(rms<.005)return {voiced:false,hz:null,midi:null,cents:null};
 const min=Math.ceil(sampleRate/1000),max=Math.min(Math.floor(sampleRate/65),Math.floor(x.length/2));
 const scores=[];
 for(let lag=min;lag<=max;lag++){let ab=0,aa=0,bb=0;for(let i=0;i<x.length-lag;i++){ab+=x[i]*x[i+lag];aa+=x[i]*x[i];bb+=x[i+lag]*x[i+lag];}scores[lag]=ab/Math.sqrt(aa*bb||1);}
 let best=-1;for(let lag=min+1;lag<max;lag++){if(scores[lag]>.85&&scores[lag]>=scores[lag-1]&&scores[lag]>=scores[lag+1]){best=lag;break;}}
 if(best<0)return {voiced:false,hz:null,midi:null,cents:null};
 const hz=sampleRate/best,note=69+12*Math.log2(hz/440),midi=Math.round(note);
 return {voiced:true,hz,midi,cents:(note-midi)*100,confidence:scores[best]};
}
