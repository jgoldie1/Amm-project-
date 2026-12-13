import {useEffect,useRef,useState} from 'react'
type MenuTone='tick'|'click'
export function useQuantumMenuFeedback(){
 const [enabled,setEnabled]=useState(false)
 const context=useRef<AudioContext|null>(null)
 const lastTick=useRef(-Infinity)
 const active=useRef(new Set<OscillatorNode>())
 const generation=useRef(0)
 const stop=()=>{
  generation.current++
  for(const node of active.current){try{node.stop()}catch{}}
  active.current.clear()
  const c=context.current;context.current=null
  if(c)void c.close().catch(()=>{})
 }
 useEffect(()=>()=>{stop()},[])
 const play=(kind:MenuTone,force=false)=>{
  if(!enabled&&!force)return
  const c=context.current
  if(!c||c.state!=='running'||active.current.size>=2)return
  if(kind==='tick'&&performance.now()-lastTick.current<120)return
  if(kind==='tick')lastTick.current=performance.now()
  try{
   const n=c.createOscillator(),gain=c.createGain(),t=c.currentTime
   const duration=kind==='tick'?.035:.07
   const pitch=.96+Math.random()*.08
   n.type='sine';n.frequency.setValueAtTime((kind==='tick'?880:520)*pitch,t)
   n.frequency.exponentialRampToValueAtTime((kind==='tick'?660:330)*pitch,t+duration)
   gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(.035,t+.006)
   gain.gain.exponentialRampToValueAtTime(.0001,t+duration)
   n.connect(gain);gain.connect(c.destination);active.current.add(n)
   n.onended=()=>{active.current.delete(n);n.disconnect();gain.disconnect()}
   n.start(t);n.stop(t+duration+.005)
  }catch{/* Audio never controls navigation or application success. */}
 }
 const toggle=()=>{
  if(enabled){setEnabled(false);stop();return}
  try{
   const Audio=window.AudioContext||(window as typeof window & {webkitAudioContext?:typeof AudioContext}).webkitAudioContext
   if(!Audio)return
   const c=new Audio();context.current=c;setEnabled(true)
   const attempt=++generation.current
   void c.resume().then(()=>{if(context.current===c&&generation.current===attempt)play('click',true)}).catch(()=>{if(context.current===c&&generation.current===attempt){setEnabled(false);stop()}})
  }catch{setEnabled(false);stop()}
 }
 return {enabled,toggle,play}
}
