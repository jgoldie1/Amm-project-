// Word-boundary approximation only: no phoneme recognition or measured lip-sync claim.
export function boundaryMouthCue(text,index,elapsedSeconds,nowMs){
 if(typeof text!=='string'||!Number.isSafeInteger(index)||index<0||index>=text.length||!Number.isFinite(elapsedSeconds)||elapsedSeconds<0||!Number.isFinite(nowMs)||nowMs<0)return null;
 const word=/^[A-Za-z]+/.exec(text.slice(index,index+64))?.[0]?.toLowerCase();
 if(!word)return null;
 const shape=/^[mbp]/.test(word)?'closed':/^[fv]/.test(word)?'teeth':/^[ouw]/.test(word)?'round':/^[ei]/.test(word)?'wide':'open';
 return {shape,atMs:nowMs,elapsedMs:elapsedSeconds*1000,durationMs:140,source:'browser-word-boundary-estimate'};
}
export function boundaryCueTrack(cue,nowMs){
 if(!cue||!Number.isFinite(nowMs)||!Number.isFinite(cue.atMs)||nowMs<cue.atMs||nowMs-cue.atMs>=cue.durationMs)return null;
 return {speechMs:nowMs-cue.atMs,cues:[{startMs:0,endMs:cue.durationMs,shape:cue.shape}]};
}
