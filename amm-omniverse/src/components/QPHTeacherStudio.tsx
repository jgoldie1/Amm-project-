import {useState,useRef} from 'react';
import {HEBREW_KEYS} from '../lib/qph/quantumKeyboard';
import {describeTeacherLesson,validateTeacherLesson,assessTeacherLesson,exportTeacherLesson,importTeacherLesson,type TeacherLesson} from '../lib/qph/qphTeacherStudio';
import QuantumHoloQphPad from './QuantumHoloQphPad';
import {applyHoloQphKey} from '../lib/qph/holoInput';
const button={minHeight:48,padding:10,borderRadius:8} as const;
export default function QPHTeacherStudio(){
 const [title,setTitle]=useState('My Hebrew coding lesson');
 const [letter,setLetter]=useState(0),[first,setFirst]=useState('5'),[second,setSecond]=useState('7');
 const [lesson,setLesson]=useState<TeacherLesson|null>(null);
 const [answer,setAnswer]=useState(''),[source,setSource]=useState('');
 const [result,setResult]=useState<ReturnType<typeof assessTeacherLesson>|null>(null),[error,setError]=useState('');
 const generation=useRef(0);
 const clear=()=>{setResult(null);setError('')};
 const load=(p:TeacherLesson)=>{generation.current++;setLesson(p);setTitle(p.title);setLetter(p.letterIndex);setFirst(String(p.first));setSecond(String(p.second));setAnswer('');setSource('');clear()};
 const build=()=>{try{if(!first.trim()||!second.trim())throw Error('Missing operands');load(validateTeacherLesson({schema:'tryamm.qph-teacher-lesson.v1',title,letterIndex:letter,first:Number(first),second:Number(second)}))}catch{setError('Enter a title and two whole numbers between -999 and 999.')}};
 const preview=lesson?describeTeacherLesson(lesson):null;
 const check=()=>{if(lesson){setResult(assessTeacherLesson(lesson,answer,source));setError('')}};
 const exportFile=()=>{if(!lesson)return;const url=URL.createObjectURL(new Blob([exportTeacherLesson(lesson)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='qph-teacher-lesson.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
 const restore=async(file:File)=>{const ticket=++generation.current;try{if(file.size>16384)throw Error('Oversized');const p=importTeacherLesson(await file.text());if(ticket===generation.current)load(p)}catch{if(ticket===generation.current)setError('Lesson file rejected. Existing preview preserved.')}};
 const draft=()=>{generation.current++;setLesson(null);clear()};
 return <section aria-label="QPH Teacher Studio" style={{display:'grid',gap:12,padding:16,border:'1px solid #7494bb',borderRadius:12,minWidth:0}}>
 <h2>QPH Teacher Studio</h2><p>Create a reusable two-part lesson: match a Paleo-Hebrew letter to its modern equivalent, then solve a QPH arithmetic exercise. This is local authoring; no classroom accounts or teacher credentials are activated.</p>
 <label htmlFor="qph-teacher-title">Lesson title</label><input id="qph-teacher-title" value={title} maxLength={80} onChange={e=>{draft();setTitle(e.target.value)}}/>
 <label htmlFor="qph-teacher-letter">Letter to teach</label><select id="qph-teacher-letter" value={letter} onChange={e=>{draft();setLetter(Number(e.target.value))}}>{HEBREW_KEYS.map((k,i)=><option value={i} key={k.name}>{k.name} · {k.paleo} · {k.modern}</option>)}</select>
 <label htmlFor="qph-teacher-first">First number</label><input id="qph-teacher-first" type="number" min={-999} max={999} step={1} value={first} onChange={e=>{draft();setFirst(e.target.value)}}/>
 <label htmlFor="qph-teacher-second">Number to add</label><input id="qph-teacher-second" type="number" min={-999} max={999} step={1} value={second} onChange={e=>{draft();setSecond(e.target.value)}}/>
 <button type="button" style={button} onClick={build}>Create practice lesson</button>
 {preview&&<><h3>{preview.lesson.title}</h3><p>Match {preview.letter.paleo} ({preview.letter.name}) to modern Hebrew.</p><div style={{display:'flex',gap:8,flexWrap:'wrap'}}>{preview.options.map(o=><button key={o} type="button" style={{...button,fontSize:26}} aria-pressed={answer===o} onClick={()=>{setAnswer(o);clear()}}>{o}</button>)}</div>
 <p>{preview.prompt}</p><label htmlFor="qph-teacher-code">Practice program</label><textarea id="qph-teacher-code" dir="ltr" rows={5} maxLength={8192} value={source} onChange={e=>{setSource(e.target.value);clear()}} style={{width:'100%',boxSizing:'border-box',fontFamily:'monospace',fontSize:18}}/>
 <QuantumHoloQphPad onKey={key=>{try{setSource(applyHoloQphKey(source,key).source);clear()}catch{setError('Code limit exceeded.')}}} onRun={check}/>
 <button type="button" style={button} onClick={check}>Check practice lesson</button>
 {result&&<p role="status">Letter: {result.letterPassed?'Pass':'Try again'} · Code: {result.codePassed?'Pass':'Try again'} · {result.completed?'Practice complete':'Keep practicing'}</p>}
 <button type="button" style={button} onClick={exportFile}>Export lesson pack</button></>}
 <label htmlFor="qph-teacher-import">Import lesson pack</label><input id="qph-teacher-import" type="file" accept=".json,application/json" onChange={e=>{const file=e.currentTarget.files?.[0];if(file&&window.confirm('Replace current lesson draft?'))void restore(file);e.currentTarget.value=''}}/>
 {error&&<p role="alert">{error}</p>}
 <p>Teacher-created practice packs do not award core curriculum XP or verified certificates. No personal student information is collected.</p>
 </section>
}
