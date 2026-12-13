import type {MouthShape,SpeechCue} from './QuantumMetaCharacterPerformance.mjs';
export type BoundaryCue={shape:MouthShape;atMs:number;elapsedMs:number;durationMs:number;source:'browser-word-boundary-estimate'};
export function boundaryMouthCue(text:string,index:number,elapsedSeconds:number,nowMs:number):BoundaryCue|null;
export function boundaryCueTrack(cue:BoundaryCue|null,nowMs:number):{speechMs:number;cues:SpeechCue[]}|null;
