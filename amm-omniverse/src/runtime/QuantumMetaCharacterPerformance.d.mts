export type MouthShape='rest'|'closed'|'open'|'wide'|'round'|'teeth';
export type SpeechCue={startMs:number;endMs:number;shape:MouthShape};
export const performanceChannels:readonly string[];
export function createSpeechCueTrack(cues:readonly SpeechCue[]):readonly Readonly<SpeechCue>[];
export function samplePerformance(input?:{timeMs?:number;speechMs?:number|null;cues?:readonly SpeechCue[];speaking?:boolean;motion?:boolean;reducedMotion?:boolean;mood?:'friendly'|'neutral'|'serious'}):{jawOpen:number;mouthWide:number;mouthRound:number;blink:number;headYaw:number;bodyYaw:number;rightShoulder:number;rightElbow:number;leftHip:number;rightHip:number;leftKnee:number;rightKnee:number;source:string;lipSyncVerified:false;externalActionAuthorized:false};
