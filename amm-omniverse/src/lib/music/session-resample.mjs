import {analyzePCM} from './audio-master.mjs';
// Linear interpolation for preview/session compatibility, not mastering-grade conversion.
export function resampleSessionAudio(channels,sourceRate,targetRate){
 analyzePCM(channels);
 if(![sourceRate,targetRate].every(r=>Number.isInteger(r)&&r>=8000&&r<=192000))throw new Error('Invalid sample rate');
 const length=Math.max(1,Math.round(channels[0].length*targetRate/sourceRate));
 if(length>16000000)throw new Error('Audio exceeds local processing limit');
 return channels.map(c=>Float32Array.from({length},(_,i)=>{
 const p=Math.min(c.length-1,i*sourceRate/targetRate),a=Math.floor(p),b=Math.min(a+1,c.length-1);
 return c[a]+(c[b]-c[a])*(p-a);
 }));
}
