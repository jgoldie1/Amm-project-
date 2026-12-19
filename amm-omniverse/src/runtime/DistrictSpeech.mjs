// Browser word events plus approximate within-word timing. No microphone access.
export function speak(actor,text,render,done){
 const synth=window.speechSynthesis
 if(!synth||!window.SpeechSynthesisUtterance){done('Voice unavailable. Read the caption.');return ()=>{}}
 const faces=[]
 actor.root.traverseVisible(m=>{if(m.morphTargetDictionary?.jawOpen!==undefined)faces.push(m)})
 const utterance=new SpeechSynthesisUtterance(text)
 utterance.lang='en-US'
 let frame,ended=false,start=0,index=0
 const cues=['viseme_AA','viseme_EE','viseme_OH','viseme_MBP','viseme_FV','viseme_L','viseme_WQ']
 function set(name,value){
  for(const m of faces){
   const n=m.morphTargetDictionary[name]
   if(n!==undefined)m.morphTargetInfluences[n]=value
  }
 }
 function tick(now){
  if(ended)return
  const elapsed=Math.max(0,now-start)
  const letter=text[index+Math.floor(elapsed/78)]?.toLowerCase()||' '
  const cue=['a','ei','ou','mbp','fv','l','wq'].findIndex(g=>g.includes(letter))
  const amount=/[a-z]/.test(letter)?.45+.18*Math.sin(elapsed*.031):0
  set('jawOpen',cue===3?0:amount*.55)
  cues.forEach((c,i)=>set(c,i===cue?amount:0))
  for(const eye of ['eyeBlinkLeft','eyeBlinkRight'])set(eye,now%3100<115?.85:0)
  render();frame=requestAnimationFrame(tick)
 }
 function finish(message){
  if(ended)return
  ended=true;clearTimeout(timer);cancelAnimationFrame(frame)
  for(const c of [...cues,'jawOpen','eyeBlinkLeft','eyeBlinkRight'])set(c,0)
  done(message)
 }
 const stop=()=>{if(!ended){finish(text);synth.cancel()}}
 const timer=setTimeout(stop,18000)
 utterance.onstart=()=>{if(!ended){start=performance.now();tick(start)}}
 utterance.onboundary=e=>{if(e.name==='word'){index=e.charIndex;start=performance.now()}}
 utterance.onend=()=>finish(text)
 utterance.onerror=()=>finish('Voice unavailable. '+text)
 synth.speak(utterance)
 return stop
}
