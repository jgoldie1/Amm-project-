import {analyzePCM} from './audio-master.mjs';
// Offline educational/studio effects, not real-time plugins or analog hardware emulation.
export const QUANTUM_EFFECTS=Object.freeze(['reverb','delay','chorus','flanger','phaser','distortion','eq']);
const range=(v,min,max)=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max;
const fields={
 reverb:{mix:[0,1,.25],room:[.2,2,1]},
 delay:{mix:[0,1,.3],seconds:[.01,1,.25],feedback:[0,.65,.35]},
 chorus:{mix:[0,1,.35],rate:[.1,5,.8],depthMs:[.2,8,4]},
 flanger:{mix:[0,1,.4],rate:[.1,5,.5],depthMs:[.2,4,2]},
 phaser:{mix:[0,1,.4],rate:[.1,5,.5]},
 distortion:{mix:[0,1,.5],drive:[1,12,3]},
 eq:{lowDb:[-12,12,0],midDb:[-12,12,0],highDb:[-12,12,0]}
};
function settings(effect){
 if(!effect||typeof effect!=='object'||!QUANTUM_EFFECTS.includes(effect.type))throw Error('Unknown audio effect');
 const spec=fields[effect.type],out={type:effect.type};
 for(const key of Object.keys(effect))if(key!=='type'&&!Object.hasOwn(spec,key))throw Error('Unknown effect setting');
 for(const [key,[min,max,fallback]] of Object.entries(spec)){
  const value=effect[key]===undefined?fallback:effect[key];
  if(!range(value,min,max))throw Error('Invalid effect setting: '+key);
  out[key]=value;
 }
 return out;
}
function interpolate(c,index){
 if(index<0)return 0;
 const left=Math.floor(index),fraction=index-left;
 return (c[left]||0)*(1-fraction)+(c[left+1]||0)*fraction;
}
function render(c,rate,e){
 const out=new Float32Array(c.length),mix=e.mix??1;
 if(mix===0)return c.slice();
 const wet=e.type==='delay'?new Float32Array(c.length):null;
 const lag=e.type==='delay'?Math.max(1,Math.round(e.seconds*rate)):0;
 const taps=e.type==='reverb'?[.031,.047,.071,.113,.173,.251].map(x=>Math.max(1,Math.round(x*rate*e.room))):[];
 const weights=[.22,.17,.13,.09,.07,.05];
 const lowA=1-Math.exp(-2*Math.PI*250/rate),highA=1-Math.exp(-2*Math.PI*1800/rate);
 let low=0,mid=0;
 const states=new Float64Array(4);
 const lg=10**((e.lowDb??0)/20),mg=10**((e.midDb??0)/20),hg=10**((e.highDb??0)/20);
 for(let i=0;i<c.length;i++){
  const x=c[i];let y=x;
  switch(e.type){
   case 'reverb':y=0;for(let j=0;j<taps.length;j++)if(i>=taps[j])y+=c[i-taps[j]]*weights[j];break;
   case 'delay':y=i>=lag?c[i-lag]+e.feedback*wet[i-lag]:0;wet[i]=y;break;
   case 'chorus':
   case 'flanger':{
    const base=e.type==='chorus'?14:5;
    const delay=(base+e.depthMs*Math.sin(2*Math.PI*e.rate*i/rate))*rate/1000;
    y=interpolate(c,i-delay);break;
   }
   case 'phaser':{
    const frequency=350+300*Math.sin(2*Math.PI*e.rate*i/rate);
    const g=Math.tan(Math.PI*frequency/rate),a=(g-1)/(g+1);
    for(let j=0;j<4;j++){const next=a*y+states[j];states[j]=y-a*next;y=next}
    break;
   }
   case 'distortion':y=Math.tanh(e.drive*x)/Math.tanh(e.drive);break;
   case 'eq':low+=lowA*(x-low);mid+=highA*(x-mid);y=lg*low+mg*(mid-low)+hg*(x-mid);break;
  }
  const value=e.type==='eq'?y:x*(1-mix)+y*mix;
  if(!Number.isFinite(value)||Math.abs(value)>64)throw Error('Effect output exceeded processing bound');
  out[i]=value;
 }
 return out;
}
export function processQuantumEffects(channels,sampleRate,effects=[]){
 if(!Number.isInteger(sampleRate)||sampleRate<8000||sampleRate>96000||!Array.isArray(effects)||effects.length>6||!Array.isArray(channels)||!channels[0]||channels.length*channels[0].length>2_000_000)throw Error('Audio effect budget exceeded or invalid input');
 if(analyzePCM(channels).peak>4)throw Error('Input level exceeds processing bound');
 const chain=effects.map(settings);
 let output=channels.map(c=>c.slice());
 for(const effect of chain)output=output.map(c=>render(c,sampleRate,effect));
 return output;
}
