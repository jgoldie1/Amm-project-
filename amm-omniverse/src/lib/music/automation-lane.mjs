export function compileAutomation(points,{min=0,max=4}={}){
 if(!Number.isFinite(min)||!Number.isFinite(max)||min>max||!Array.isArray(points)||!points.length||points.length>10000)throw new Error('Invalid automation');
 const lane=points.map(p=>{if(!Number.isSafeInteger(p.sample)||p.sample<0||!Number.isFinite(p.value)||p.value<min||p.value>max)throw new Error('Invalid automation point');return Object.freeze({sample:p.sample,value:p.value});}).sort((a,b)=>a.sample-b.sample);
 if(lane.some((p,i)=>i>0&&p.sample===lane[i-1].sample))throw new Error('Duplicate automation point');
 return Object.freeze(lane);
}
export function applyGainAutomation(samples,points){
 if(!(samples instanceof Float32Array)||samples.some(x=>!Number.isFinite(x)))throw new Error('Invalid audio');
 const lane=compileAutomation(points);let j=0;
 return Float32Array.from(samples,(x,i)=>{while(j+1<lane.length&&i>=lane[j+1].sample)j++;const a=lane[j],b=lane[j+1];const f=b?Math.max(0,(i-a.sample)/(b.sample-a.sample)):0;return x*(b?a.value+(b.value-a.value)*f:a.value);});
}
