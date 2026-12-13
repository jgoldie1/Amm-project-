import {analyzePCM,encodeWav} from './audio-master.mjs';
export function mixStudioTracks(tracks,sampleRate){
 if(!Array.isArray(tracks)||!tracks.length||tracks.length>64||!Number.isInteger(sampleRate)||sampleRate<8000||sampleRate>192000)throw new Error('Invalid session');
 let length=0;
 for(const t of tracks){
 analyzePCM(t.channels);
 if(!Number.isFinite(t.gain)||t.gain<0||t.gain>4||!Number.isFinite(t.pan)||Math.abs(t.pan)>1||!Number.isSafeInteger(t.offset)||t.offset<0||typeof t.mute!=='boolean'||typeof t.solo!=='boolean')throw new Error('Invalid track controls');
 length=Math.max(length,t.offset+t.channels[0].length);
 }
 if(length>sampleRate*600||length>16000000)throw new Error('Session exceeds local rendering limit');
 const left=new Float32Array(length),right=new Float32Array(length),solo=tracks.some(t=>t.solo&&!t.mute);
 for(const t of tracks){
 if(t.mute||(solo&&!t.solo))continue;
 const angle=(t.pan+1)*Math.PI/4;
 const l=t.channels[0],r=t.channels[1]??l;
 const lg=t.gain*Math.cos(angle),rg=t.gain*Math.sin(angle);
 for(let i=0;i<l.length;i++){left[t.offset+i]+=l[i]*lg;right[t.offset+i]+=r[i]*rg;}
 }
 const channels=[left,right],before=analyzePCM(channels),gain=before.peak>.98?.98/before.peak:1;
 if(gain<1)for(const c of channels)for(let i=0;i<c.length;i++)c[i]*=gain;
 return {channels,peak:analyzePCM(channels).peak,appliedGain:gain,wav:encodeWav(channels,sampleRate)};
}
