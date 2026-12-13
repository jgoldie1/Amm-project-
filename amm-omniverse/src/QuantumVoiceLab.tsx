import QuantumCommunityVoiceResearch from './components/QuantumCommunityVoiceResearch'
import {selectQuantumLocalVoice,quantumVoiceSettings} from './runtime/QuantumVoiceLabCore.mjs'
import {useEffect,useRef,useState} from 'react'
export default function QuantumVoiceLab(){
 const [voices,setVoices]=useState<SpeechSynthesisVoice[]>([]),[selected,setSelected]=useState(''),[script,setScript]=useState('Welcome to TRYAMM Quantum VoiceLab.'),[rate,setRate]=useState(1),[pitch,setPitch]=useState(1),[status,setStatus]=useState(''),[speaking,setSpeaking]=useState(false)
 const generation=useRef(0)
 const supported=typeof window!=='undefined'&&'speechSynthesis' in window&&'SpeechSynthesisUtterance' in window
 useEffect(()=>{
  if(!supported)return
  const synth=window.speechSynthesis
  const refresh=()=>setVoices(synth.getVoices().filter(v=>v.localService))
  refresh();synth.addEventListener('voiceschanged',refresh)
  return()=>{generation.current++;synth.removeEventListener('voiceschanged',refresh);synth.cancel()}
 },[supported])
 function stop(){generation.current++;if(supported)window.speechSynthesis.cancel();setSpeaking(false);setStatus('Speech stopped.')}
 function speak(){
  if(!supported||!script.trim())return
  const synth=window.speechSynthesis
  const voice=selectQuantumLocalVoice(voices,{preferredURI:selected,deviceLanguage:navigator.language})
  if(!voice||!voice.localService){setStatus('No device-local voice available. Text remains available.');return}
  const token=++generation.current;synth.cancel()
  const u=new SpeechSynthesisUtterance(script.trim().slice(0,1000))
  u.voice=voice;u.lang=voice.lang;const settings=quantumVoiceSettings(rate,pitch);u.rate=settings.rate;u.pitch=settings.pitch
  u.onend=()=>{if(generation.current===token){setSpeaking(false);setStatus('Speech finished.')}}
  u.onerror=()=>{if(generation.current===token){setSpeaking(false);setStatus('Speech unavailable. Use the text fallback or retry.')}} 
  try{setSpeaking(true);setStatus('Using a device-provided local voice.');synth.speak(u)}catch{setSpeaking(false);setStatus('Speech unavailable. Text fallback retained.')}
 }
 return <section id="quantum-voice-lab"><h2>Quantum VoiceLab</h2><p>Free device speech preview. Uses browser and operating-system voices, not TRYAMM-owned speech model weights. No voice cloning, recording, audio upload or paid service is enabled. Do not enter confidential information.</p><label>Speech script<textarea maxLength={1000} value={script} onChange={e=>setScript(e.target.value)}/></label><label>Device-local voice<select value={selected} onChange={e=>setSelected(e.target.value)}><option value="">First available local voice</option>{voices.map(v=><option key={v.voiceURI} value={v.voiceURI}>{v.name} · {v.lang}</option>)}</select></label><label>Speaking speed: {rate.toFixed(1)}<input type="range" min=".5" max="1.5" step=".1" value={rate} onChange={e=>setRate(Number(e.target.value))}/></label><label>Voice pitch: {pitch.toFixed(1)}<input type="range" min=".5" max="1.5" step=".1" value={pitch} onChange={e=>setPitch(Number(e.target.value))}/></label><div className="controls"><button disabled={!supported||!voices.length||!script.trim()||speaking} onClick={speak}>Speak preview</button><button disabled={!speaking} onClick={stop}>Stop speech</button></div><p role="status">{status||(!supported?'Speech not supported on this device.':!voices.length?'No device-local voice found. Text fallback available.':'Ready for speech preview.')}</p><QuantumCommunityVoiceResearch/></section>
}
