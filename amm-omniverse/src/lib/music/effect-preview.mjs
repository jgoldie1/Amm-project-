import {renderInstrumental} from './instrumental-preview.mjs';
import {processQuantumEffects,QUANTUM_EFFECTS} from './quantum-effects.mjs';
import {analyzePCM,encodeWav} from './audio-master.mjs';
export function renderEffectPreview({bpm=100,genre='gospel',type='reverb',strength=.3}={}){
 if(!QUANTUM_EFFECTS.includes(type)||!Number.isFinite(strength)||strength<0||strength>1)throw Error('Invalid effect preview controls');
 const source=renderInstrumental({bpm,bars:2,genre});
 const dry=Float32Array.from(source.tracks[0],(_,i)=>source.tracks.reduce((sum,c)=>sum+c[i],0));
 const effect=type==='eq'?{type,lowDb:6*strength,midDb:-3*strength,highDb:3*strength}:{type,mix:strength};
 const [wet]=processQuantumEffects([dry],source.sampleRate,[effect]);
 const peak=Math.max(analyzePCM([dry]).peak,analyzePCM([wet]).peak);
 const gain=peak?Math.min(1,.7/peak):1;
 const scaled=c=>Float32Array.from(c,x=>x*gain);
 const a=scaled(dry),b=scaled(wet);
 return {dryWav:encodeWav([a],source.sampleRate),wetWav:encodeWav([b],source.sampleRate),sampleRate:source.sampleRate,durationSeconds:dry.length/source.sampleRate,dryPeak:analyzePCM([a]).peak,wetPeak:analyzePCM([b]).peak,sharedGain:gain,source:'original-procedural-preview',published:false};
}
