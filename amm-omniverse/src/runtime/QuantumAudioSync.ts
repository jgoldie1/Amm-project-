// Original local PCM analysis. Transients are estimates, not verified musical beats.
export function detectAudioTransients(bytes:ArrayBuffer){
 if(!(bytes instanceof ArrayBuffer)||bytes.byteLength<44||bytes.byteLength>16*1024*1024)throw Error('Invalid WAV size')
 const d=new DataView(bytes),tag=(i:number)=>String.fromCharCode(...new Uint8Array(bytes,i,4))
 if(tag(0)!=='RIFF'||tag(8)!=='WAVE'||d.getUint32(4,true)+8!==bytes.byteLength)throw Error('Invalid RIFF')
 let format:number[]|null=null,dataStart=-1,dataSize=0
 for(let p=12;p<bytes.byteLength;){
  if(p+8>bytes.byteLength)throw Error('Truncated chunk')
  const name=tag(p),size=d.getUint32(p+4,true),start=p+8,next=start+size+(size%2)
  if(next>bytes.byteLength)throw Error('Truncated chunk')
  if(name==='fmt '){
   if(format||size<16)throw Error('Invalid format chunk')
   format=[d.getUint16(start,true),d.getUint16(start+2,true),d.getUint32(start+4,true),d.getUint32(start+8,true),d.getUint16(start+12,true),d.getUint16(start+14,true)]
  }
  if(name==='data'){if(dataStart!==-1)throw Error('Duplicate data');dataStart=start;dataSize=size}
  p=next
 }
 if(!format)throw Error('Missing format')
 const [encoding,channels,rate,byteRate,align,bits]=format
 if(encoding!==1||![1,2].includes(channels)||rate<8000||rate>48000||bits!==16||align!==channels*2||byteRate!==rate*align||dataStart<0||dataSize%align!==0)throw Error('Use mono or stereo 16-bit PCM WAV at 8–48 kHz')
 const frames=dataSize/align,durationSeconds=frames/rate
 if(durationSeconds<.1||durationSeconds>120)throw Error('Audio duration must be 0.1–120 seconds')
 const hop=Math.round(rate*.01),energy:number[]=[]
 for(let i=0;i<frames;i+=hop){
  let sum=0
  const end=Math.min(frames,i+hop)
  for(let j=i;j<end;j++)for(let c=0;c<channels;c++){const v=d.getInt16(dataStart+j*align+c*2,true)/32768;sum+=v*v}
  energy.push(Math.sqrt(sum/((end-i)*channels)))
 }
 const peak=Math.max(...energy),events:number[]=[]
 let last=-Infinity
 for(let i=1;i<energy.length;i++){
  const rise=energy[i]-energy[i-1],t=i*hop/rate
  if(energy[i]>=Math.max(.01,peak*.12)&&rise>=Math.max(.008,peak*.08)&&t-last>=.15){events.push(t);last=t}
 }
 return {durationSeconds,sampleRate:rate,channels,transientSeconds:events,analysis:'energy-rise-estimate' as const,beatGridVerified:false,rightsVerified:false}
}
export function alignSceneCuts(durations:number[],transients:number[],audioDuration:number){
 if(!Array.isArray(durations)||durations.length<1||durations.length>12||durations.some(x=>!Number.isInteger(x)||x<1||x>60)||!Number.isFinite(audioDuration)||audioDuration<=0||audioDuration>120||!Array.isArray(transients)||transients.length>1000||transients.some((x,i)=>!Number.isFinite(x)||x<0||x>audioDuration||(i>0&&x<=transients[i-1])))throw Error('Invalid timing')
 const total=durations.reduce((a,b)=>a+b,0)
 if(total>300||total>audioDuration)throw Error('Audio must cover storyboard')
 let nominal=0,previous=0
 const boundaries=durations.map((duration,i)=>{
  nominal+=duration
  let end=nominal
  if(i<durations.length-1){
   const candidates=transients.filter(x=>Math.abs(x-nominal)<=.3&&x>=previous+.7&&x<=nominal+.3&&x<=total-(durations.length-i-1)*.7)
   candidates.sort((a,b)=>Math.abs(a-nominal)-Math.abs(b-nominal)||a-b)
   if(candidates.length)end=candidates[0]
  }
  const result={sceneIndex:i,startSeconds:previous,endSeconds:end,alignedToTransient:end!==nominal||i<durations.length-1&&transients.includes(end)}
  previous=end;return result
 })
 return {boundaries,durationSeconds:total,previewOnly:true,mediaRendered:false}
}
