import {analyzePCM} from './audio-master.mjs';
export function processDynamics(channels,sampleRate,{thresholdDb=-18,ratio=3,attackMs=10,releaseMs=100,gateDb=-65,ceiling=.98}={}){
 analyzePCM(channels);
 if(!Number.isInteger(sampleRate)||sampleRate<8000||sampleRate>192000||![thresholdDb,ratio,attackMs,releaseMs,gateDb,ceiling].every(Number.isFinite)||thresholdDb>0||thresholdDb< -100||ratio<1||ratio>20||attackMs<.1||attackMs>1000||releaseMs<1||releaseMs>5000||gateDb< -120||gateDb>thresholdDb||ceiling<=0||ceiling>1)throw new Error('Invalid dynamics settings');
 const out=channels.map(c=>new Float32Array(c.length));
 const attack=Math.exp(-1000/(sampleRate*attackMs)),release=Math.exp(-1000/(sampleRate*releaseMs));
 let envelope=0,gain=1;
 for(let i=0;i<channels[0].length;i++){
 const peak=Math.max(...channels.map(c=>Math.abs(c[i])));
 const a=peak>envelope?attack:release;
 envelope=a*envelope+(1-a)*peak;
 const db=20*Math.log10(Math.max(envelope,1e-12));
 const target=db<gateDb?0:10**(-Math.max(0,db-thresholdDb)*(1-1/ratio)/20);
 const k=target<gain?attack:release;gain=k*gain+(1-k)*target;
 const safe=Math.min(gain,ceiling/Math.max(peak,1e-12));
 for(let j=0;j<channels.length;j++)out[j][i]=channels[j][i]*safe;
 }
 return out;
}
