import QuantumUniversalTranslationPanel from './QuantumUniversalTranslationPanel'
import {COMMON_TARGET_LANGUAGES,canonicalTargetLanguage} from '../runtime/QuantumUniversalTranslation.mjs'
import {useEffect,useRef,useState} from 'react'
import {createTurnGate,encryptPlan} from '../runtime/QuantumHoloSecureSession.mjs'
const cast=['bj-stubbs','jacobie-stubbs','lateasia-monroe','ARIA','NOVA','JARVIS']
export default function SecureHoloPanel({mode,project}:{mode:'rehearsal'|'project';project?:unknown}){
 const [language,setLanguage]=useState(()=>{try{return canonicalTargetLanguage(navigator.language)}catch{return 'en'}})
 const gate=useRef(createTurnGate()),[speaker,setSpeaker]=useState(cast[0]),[line,setLine]=useState(''),[active,setActive]=useState(false),[password,setPassword]=useState(''),[status,setStatus]=useState(''),[busy,setBusy]=useState(false),[file,setFile]=useState<Blob|null>(null)
 const utterance=useRef<SpeechSynthesisUtterance|null>(null)
 const snapshot=JSON.stringify(mode==='project'?project:{speaker,line,language})
 const latest=useRef(snapshot);latest.current=snapshot
 const prepared=useRef('')
 function stop(){gate.current.stop();if(utterance.current){window.speechSynthesis?.cancel();utterance.current=null}setActive(false)}
 useEffect(()=>{const hide=()=>{if(document.hidden)stop()};window.addEventListener('pagehide',stop);document.addEventListener('visibilitychange',hide);return()=>{window.removeEventListener('pagehide',stop);document.removeEventListener('visibilitychange',hide);gate.current.stop();if(utterance.current)window.speechSynthesis?.cancel()}},[])
 useEffect(()=>{setFile(null)},[snapshot])
 function speak(){
  if(!line.trim()||!window.speechSynthesis||typeof SpeechSynthesisUtterance==='undefined'){setStatus('Speech unavailable or empty. Text remains available.');return}
  if(window.speechSynthesis.speaking||window.speechSynthesis.pending){setStatus('Another voice is active. Stop it before rehearsing.');return}
  const token=gate.current.begin(speaker);if(!token)return
  const voices=window.speechSynthesis.getVoices().filter(v=>v.localService);const voice=voices.find(v=>v.lang.toLowerCase()===language.toLowerCase())||voices.find(v=>v.lang.split('-')[0].toLowerCase()===language.split('-')[0].toLowerCase());if(!voice){gate.current.stop();setStatus('No matching local voice. Read the text instead.');return}const u=new SpeechSynthesisUtterance(line);u.lang=language;u.voice=voice;utterance.current=u;setActive(true)
  const finish=(message:string)=>{if(gate.current.finish(token)){utterance.current=null;setActive(false);setStatus(message)}}
  u.onend=()=>finish('Rehearsal finished.');u.onerror=()=>finish('Speech unavailable or interrupted.')
  try{window.speechSynthesis.speak(u)}catch{finish('Speech unavailable.')}
 }
 async function prepare(){setBusy(true);setFile(null);try{const source=snapshot;const encrypted=await encryptPlan(JSON.parse(source),password);if(latest.current!==source){setStatus('Project changed. Prepare a new encrypted copy.');return}prepared.current=source;setFile(new Blob([JSON.stringify(encrypted)],{type:'application/json'}));setStatus('Encrypted copy ready. Save it using the button below.')}catch{setStatus('Encryption failed. No plaintext export was created.')}finally{setPassword('');setBusy(false)}}
 function save(){if(!file||prepared.current!==latest.current)return;const url=URL.createObjectURL(file),a=document.createElement('a');a.href=url;a.download='tryamm-secure-project.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)}
 const button={minHeight:44,minWidth:44}
 return <details><summary style={button}>Quantum Secure {mode==='project'?'Project':'Rehearsal'}</summary>
 {mode==='rehearsal'&&<><label>Character<select disabled={active||busy} value={speaker} onChange={e=>setSpeaker(e.target.value)}>{cast.map(id=><option key={id}>{id}</option>)}</select></label><label>Speech language<select disabled={active||busy} value={COMMON_TARGET_LANGUAGES.some(l=>l.tag===language)?language:'custom'} onChange={e=>{if(e.target.value==='custom'){try{setLanguage(canonicalTargetLanguage(navigator.language))}catch{setLanguage('en')}}else setLanguage(e.target.value)}}><option value="custom">Device language</option>{COMMON_TARGET_LANGUAGES.map(l=><option key={l.tag} value={l.tag}>{l.label}</option>)}</select></label><label>Rehearsal line<textarea maxLength={2000} disabled={active||busy} value={line} onChange={e=>setLine(e.target.value)}/></label><button style={button} disabled={active||busy||!line.trim()} onClick={speak}>Speak line</button><button style={button} onClick={stop}>Stop speech</button><p>Uses the device voice, not a cloned character voice. No AI dialogue or facial synchronization.</p></>}
 <p>Encrypt a local copy with a unique strong passphrase. Keep it safe; there is no password recovery. This does not encrypt other studio storage or uploads.</p><label>Passphrase<input type="password" autoComplete="new-password" maxLength={1024} disabled={busy} value={password} onChange={e=>setPassword(e.target.value)}/></label><button style={button} disabled={busy||active||password.length<12||(mode==='rehearsal'&&!line.trim())} onClick={prepare}>Prepare encrypted copy</button><button style={button} disabled={!file||busy} onClick={save}>Save encrypted copy</button><p role="status">{status}</p><QuantumUniversalTranslationPanel onUseTranslation={mode==='rehearsal'&&!active&&!busy?(text,tag)=>{setLine(text);setLanguage(tag);setStatus('Translation copied to rehearsal. Review before speaking.')}:undefined}/></details>
}
