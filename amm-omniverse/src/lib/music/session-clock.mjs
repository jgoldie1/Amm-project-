// Sample-domain transport calculations; hardware clock integration is separate.
export function createSessionClock({sampleRate=48000,bpm=100,beatsPerBar=4,latencySamples=0}={}){
 if(!Number.isInteger(sampleRate)||sampleRate<8000||sampleRate>192000||!Number.isFinite(bpm)||bpm<20||bpm>400||!Number.isInteger(beatsPerBar)||beatsPerBar<1||beatsPerBar>16||!Number.isSafeInteger(latencySamples)||latencySamples<0||latencySamples>sampleRate*2)throw new Error('Invalid session clock');
 const valid=x=>{if(!Number.isFinite(x)||x<0)throw new Error('Invalid position');return x;};
 const sample=x=>{const n=Math.round(valid(x));if(!Number.isSafeInteger(n))throw new Error('Position overflow');return n;};
 return Object.freeze({sampleRate,bpm,beatsPerBar,latencySamples,
 secondsToSamples:s=>sample(valid(s)*sampleRate),
 beatsToSamples:b=>sample(valid(b)*60*sampleRate/bpm),
 samplesToBeats:s=>sample(s)*bpm/(60*sampleRate),
 barToSamples:b=>sample(valid(b)*beatsPerBar*60*sampleRate/bpm),
 compensateRecording:s=>Math.max(0,sample(s)-latencySamples)
 });
}
