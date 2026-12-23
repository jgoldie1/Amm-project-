// Quantum Beat Synchronizer: offline manual tempo cue planning; no audio analysis or rendering.
export function buildBeatCueSheet({bpm,duration=300,beatsPerCut=16,firstBeatSeconds=0}={}){
  const fps=30;
  if(!Number.isFinite(bpm)||bpm<40||bpm>240||!Number.isInteger(duration)||duration<1||duration>300||!Number.isInteger(beatsPerCut)||beatsPerCut<1||beatsPerCut>32||!Number.isFinite(firstBeatSeconds)||firstBeatSeconds<0||firstBeatSeconds>=duration)throw Error('Invalid BPM, duration, cut interval or first beat');
  const totalFrames=duration*fps;
  const framesPerBeat=60*fps/bpm;
  const cues=[];
  for(let i=0;;i++){
    const frame=Math.round(firstBeatSeconds*fps+i*framesPerBeat);
    if(frame>=totalFrames)break;
    if(i%beatsPerCut===0&&frame>0)cues.push({beat:i+1,frame,seconds:frame/fps});
  }
  const boundaries=[0,...cues.map(c=>c.frame),totalFrames];
  const shots=boundaries.slice(0,-1).map((startFrame,i)=>({id:i+1,startFrame,endFrame:boundaries[i+1],frameCount:boundaries[i+1]-startFrame}));
  return {bpm,fps,totalFrames,duration,firstBeatSeconds,beatsPerCut,cues,shots,automaticBeatDetection:false,rendererIntegrated:false,disclosure:'Manual BPM and first beat; cues are for editing, not rendered synchronization'};
}
export function beatCueCsv(sheet){
  return ['beat,frame,seconds',...sheet.cues.map(c=>`${c.beat},${c.frame},${c.seconds.toFixed(6)}`)].join('\n')+'\n';
}
