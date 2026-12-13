import {resampleSessionAudio} from './session-resample.mjs';
import {applyGainAutomation} from './automation-lane.mjs';
import {processDynamics} from './studio-dynamics.mjs';
import {processQuantumEffects} from './quantum-effects.mjs';
import {mixStudioTracks} from './studio-mixer.mjs';
export function renderStudioSession({tracks,sampleRate=48000}){
 if(!Array.isArray(tracks)||tracks.length<1||tracks.length>64)throw new Error('Invalid session tracks');
 const prepared=tracks.map(t=>{
 let channels=resampleSessionAudio(t.channels,t.sampleRate,sampleRate);
 if(t.automation)channels=channels.map(c=>applyGainAutomation(c,t.automation));
 if(t.effects!==undefined)channels=processQuantumEffects(channels,sampleRate,t.effects);
 if(t.dynamics)channels=processDynamics(channels,sampleRate,t.dynamics);
 return {channels,gain:t.gain??1,pan:t.pan??0,mute:t.mute??false,solo:t.solo??false,offset:t.offset??0};
 });
 return mixStudioTracks(prepared,sampleRate);
}
