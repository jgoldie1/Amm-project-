export type PreviewEffect='reverb'|'delay'|'chorus'|'flanger'|'phaser'|'distortion'|'eq';
export function renderEffectPreview(input?:{bpm?:number;type?:PreviewEffect;strength?:number}):{dryWav:ArrayBuffer;wetWav:ArrayBuffer;sampleRate:number;durationSeconds:number;dryPeak:number;wetPeak:number;sharedGain:number;source:string;published:false};
