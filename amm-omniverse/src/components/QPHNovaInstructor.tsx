import {lazy,Suspense,useEffect,useRef,useState} from 'react';
import {facultyMember,type FacultyId} from '../education/quantumFaculty';
import {novaLesson,type NovaTopic} from '../lib/qph/qphNovaInstructor';
const Rig=lazy(()=>import('../HoloHumanRigPreview'));
const btn={minHeight:48,padding:8,borderRadius:8,touchAction:'manipulation'} as const;
export default function QPHNovaInstructor({topic,instructorId='nova'}:{topic:NovaTopic;instructorId?:FacultyId}){
 const lesson=novaLesson(topic),faculty=facultyMember(instructorId),name=faculty.name;
 const [avatar,setAvatar]=useState(false),[hint,setHint]=useState(false),[speaking,setSpeaking]=useState(false),[notice,setNotice]=useState('');
 const utterance=useRef<SpeechSynthesisUtterance|null>(null);
 const stop=()=>{if(utterance.current){utterance.current.onend=null;utterance.current.onerror=null;utterance.current=null;window.speechSynthesis?.cancel()}setSpeaking(false)};
 useEffect(()=>{setHint(false);setNotice('');setSpeaking(false);return()=>{if(utterance.current){utterance.current.onend=null;utterance.current.onerror=null;utterance.current=null;window.speechSynthesis?.cancel()}}},[topic,instructorId]);
 const read=()=>{
  if(typeof window.SpeechSynthesisUtterance!=='function'||!window.speechSynthesis){setNotice('Device speech unavailable. Read the lesson transcript.');return}
  const synth=window.speechSynthesis;
  if(utterance.current){stop();return}
  if(synth.speaking||synth.pending){setNotice('Another speech session is active. Finish it first.');return}
  const voice=synth.getVoices().find(v=>v.localService&&/^en(?:-|$)/i.test(v.lang));
  if(!voice){setNotice('No local English voice found. The lesson transcript remains available.');return}
  try{const u=new SpeechSynthesisUtterance(lesson.explanation);u.voice=voice;u.lang=voice.lang;u.rate=.85;utterance.current=u;u.onend=()=>{if(utterance.current===u){utterance.current=null;setSpeaking(false)}};u.onerror=()=>{if(utterance.current===u){utterance.current=null;setSpeaking(false);setNotice('Device speech could not play.')}};setSpeaking(true);setNotice('');synth.speak(u)}catch{utterance.current=null;setSpeaking(false);setNotice('Device speech could not start.')}
 };
 return <section aria-label={name+" digital instructor"} style={{display:'grid',gap:8,padding:10,border:'1px solid #71e3cd',borderRadius:10,minWidth:0}}>
 <h3 style={{margin:0,fontSize:16}}>{name} · {lesson.title}</h3>
 <p style={{fontSize:12,margin:0}}>Original digital instructor prototype. Scripted lesson guidance, not a live human or unrestricted AI tutor.</p>
 <button type="button" style={btn} aria-expanded={avatar} onClick={()=>setAvatar(v=>!v)}>{avatar?'Hide '+name+' 3D avatar':'Show '+name+' 3D avatar'}</button>
 {avatar&&<Suspense fallback={<p>Loading instructor character preview…</p>}><Rig person="NOVA" displayName={name} holographic={instructorId==='nova'} motion={false} speaking={speaking} customization={instructorId==='nova'?undefined:{outfit:faculty.color,hair:faculty.hair,skin:faculty.skin,expression:'Friendly'}}/></Suspense>}
 <p aria-label="NOVA lesson transcript">{lesson.explanation}</p>
 <button type="button" style={btn} onClick={read}>{speaking?'Stop '+name+' narration':'Listen to '+name+' lesson'}</button>
 <button type="button" style={btn} aria-expanded={hint} onClick={()=>setHint(v=>!v)}>{hint?'Hide coaching hint':'Show coaching hint'}</button>
 {hint&&<p>{lesson.hint}</p>}{notice&&<p>{notice}</p>}
 <small>Optional local English device narration only. No microphone, remote voice service, ancient pronunciation claim or physical hologram.</small>
 </section>
}
