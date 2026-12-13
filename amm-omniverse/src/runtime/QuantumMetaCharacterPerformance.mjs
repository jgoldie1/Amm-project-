// Original deterministic performance policy. No biometric inference, speech synthesis or external actions.
const shapes=Object.freeze({rest:0,closed:.02,open:1,wide:.55,round:.65,teeth:.25});
export const performanceChannels=Object.freeze(['jawOpen','mouthWide','mouthRound','blink','headYaw','bodyYaw','rightShoulder','rightElbow','leftHip','rightHip','leftKnee','rightKnee']);
const moods=Object.freeze({friendly:.7,neutral:.3,serious:.15});
const clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));
export function createSpeechCueTrack(cues){
 if(!Array.isArray(cues)||cues.length>4096)throw Error('Invalid speech cue track');
 let last=0;
 const track=cues.map(c=>{
  if(!c||!Number.isFinite(c.startMs)||!Number.isFinite(c.endMs)||c.startMs<last||c.endMs<=c.startMs||c.endMs>600000||!Object.hasOwn(shapes,c.shape))throw Error('Invalid or overlapping speech cue');
  last=c.endMs;return Object.freeze({startMs:c.startMs,endMs:c.endMs,shape:c.shape});
 });
 return Object.freeze(track);
}
export function samplePerformance({timeMs=0,speechMs=null,cues=[],speaking=false,motion=false,reducedMotion=false,mood='neutral'}={}){
 if(!Number.isFinite(timeMs)||timeMs<0||!Object.hasOwn(moods,mood)||![speaking,motion,reducedMotion].every(x=>typeof x==='boolean')||(speechMs!==null&&(!Number.isFinite(speechMs)||speechMs<0)))throw Error('Invalid performance input');
 const neutral={jawOpen:0,mouthWide:0,mouthRound:0,blink:0,headYaw:0,bodyYaw:0,rightShoulder:.15,rightElbow:0,leftHip:0,rightHip:0,leftKnee:0,rightKnee:0};
 if(reducedMotion)return {...neutral,source:'reduced-motion',lipSyncVerified:false,externalActionAuthorized:false};
 const t=timeMs/1000,expressiveness=moods[mood];
 let shape='rest',source='idle',jaw=0;
 if(speaking&&speechMs!==null&&cues.length){
  // Caller must pass a validated cue track and the actual playback clock.
  const cue=cues.find(c=>speechMs>=c.startMs&&speechMs<c.endMs);
  if(cue&&Object.hasOwn(shapes,cue.shape))shape=cue.shape;
  jaw=shapes[shape];source='supplied-timing';
 }else if(speaking){jaw=.38+.23*Math.sin(t*15);source='speaking-visual-fallback'}
 const blinkPhase=timeMs%4700;
 const blink=blinkPhase>=4400?Math.max(0,1-Math.abs(blinkPhase-4550)/150):0;
 const swing=motion?Math.sin(t*2)*.08:0;
 return {jawOpen:clamp(jaw,0,1),mouthWide:shape==='wide'?.65:0,mouthRound:shape==='round'?.7:0,blink,
 headYaw:motion?Math.sin(t*1.2)*.12:0,bodyYaw:motion?Math.sin(t*.7)*.2:0,
 rightShoulder:motion?1.9:.15,rightElbow:motion?.45+Math.sin(t*5)*.35*expressiveness:0,
 leftHip:swing,rightHip:-swing,leftKnee:Math.max(0,swing)*1.5,rightKnee:Math.max(0,-swing)*1.5,
 source,lipSyncVerified:false,externalActionAuthorized:false};
}
