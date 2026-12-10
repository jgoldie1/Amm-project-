// Cue planning only; playback adapter and licensed audio assets are separate.
const cues=Object.freeze({footstep:'effects',door:'effects',stairs:'effects',elevator:'effects',engine:'vehicles',horn:'vehicles',rain:'ambience',wind:'ambience',traffic:'ambience',crowd:'ambience',water:'ambience',music:'music',dialogue:'voice',alarm:'effects'});
export function planAudioCue({event,distance=0,occluded=false,muted=false,volume=1}={}){
 if(!Object.hasOwn(cues,event)||!Number.isFinite(distance)||distance<0||!Number.isFinite(volume)||volume<0||volume>1||typeof muted!=='boolean'||typeof occluded!=='boolean')throw new RangeError('Invalid audio cue');
 return {event,bus:cues[event],gain:muted?0:volume*(occluded?0.35:1)/(1+(distance/10)**2),caption:event,playbackVerified:false};
}
