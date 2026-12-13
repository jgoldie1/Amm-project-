// Replace only the selected sample range; keep the original take intact.
export function punchTake({original,take,start,end,fadeSamples=128}){
 if(!(original instanceof Float32Array)||!(take instanceof Float32Array)||!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start<0||end<=start||end>original.length||take.length!==end-start||!Number.isSafeInteger(fadeSamples)||fadeSamples<0||original.some(x=>!Number.isFinite(x))||take.some(x=>!Number.isFinite(x)))throw new Error('Invalid punch recording');
 const output=original.slice(),fade=Math.min(fadeSamples,Math.floor(take.length/2));
 for(let i=0;i<take.length;i++){
 const weight=fade?Math.min(1,i/fade,(take.length-1-i)/fade):1;
 output[start+i]=original[start+i]*(1-weight)+take[i]*weight;
 }
 return output;
}
export function planPunch({startSeconds,endSeconds,preRollSeconds=2,sampleRate=48000}){
 if(![startSeconds,endSeconds,preRollSeconds].every(Number.isFinite)||startSeconds<0||endSeconds<=startSeconds||preRollSeconds<0||!Number.isInteger(sampleRate)||sampleRate<8000||sampleRate>192000)throw new Error('Invalid punch range');
 const start=Math.round(startSeconds*sampleRate),end=Math.round(endSeconds*sampleRate);
 if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||end<=start)throw new Error('Invalid sample range');
 return Object.freeze({start,end,playFrom:Math.max(0,startSeconds-preRollSeconds),durationSamples:end-start});
}
