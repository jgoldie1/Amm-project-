export function analyzePCM(channels){
 if(!Array.isArray(channels)||!channels.length||channels.length>2||!channels[0]?.length||channels.some(c=>!(c instanceof Float32Array)||c.length!==channels[0].length))throw new Error('Invalid PCM');
 let peak=0,sum=0,clipped=0;
 for(const c of channels)for(const x of c){if(!Number.isFinite(x))throw new Error('Invalid sample');peak=Math.max(peak,Math.abs(x));sum+=x*x;if(Math.abs(x)>=1)clipped++;}
 return {peak,rms:Math.sqrt(sum/(channels.length*channels[0].length)),clipped};
}
export function normalizePCM(channels,target=.89){
 const {peak}=analyzePCM(channels);
 if(!Number.isFinite(target)||target<=0||target>1)throw new Error('Invalid target');
 const gain=peak?Math.min(4,target/peak):1;
 return channels.map(c=>Float32Array.from(c,x=>x*gain));
}
export function encodeWav(channels,sampleRate){
 analyzePCM(channels);
 if(!Number.isInteger(sampleRate)||sampleRate<8000||sampleRate>192000)throw new Error('Invalid sample rate');
 const n=channels.length,bytes=channels[0].length*n*2;
 if(bytes>0xffffffff-36)throw new Error('WAV too large');
 const b=new ArrayBuffer(44+bytes),v=new DataView(b);
 const tag=(p,s)=>{for(let i=0;i<s.length;i++)v.setUint8(p+i,s.charCodeAt(i));};
 tag(0,'RIFF');v.setUint32(4,36+bytes,true);tag(8,'WAVE');tag(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,n,true);v.setUint32(24,sampleRate,true);v.setUint32(28,sampleRate*n*2,true);v.setUint16(32,n*2,true);v.setUint16(34,16,true);tag(36,'data');v.setUint32(40,bytes,true);
 let p=44;for(let i=0;i<channels[0].length;i++)for(const c of channels){const x=Math.max(-1,Math.min(1,c[i]));v.setInt16(p,Math.round(x*(x<0?32768:32767)),true);p+=2;}
 return b;
}
