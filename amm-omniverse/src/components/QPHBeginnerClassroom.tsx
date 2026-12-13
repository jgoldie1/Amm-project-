import {useState} from 'react';
import {academyLessons,assessLesson} from '../lib/qph/qph-academy-runtime.mjs';
import {runQPH} from '../lib/qph/qph-interpreter.mjs';
const lessons=academyLessons();
const large={minHeight:48,padding:10,borderRadius:8,touchAction:'manipulation'} as const;
export default function QPHBeginnerClassroom(){
 const [lessonId,setLessonId]=useState(lessons[0].id);
 const lesson=lessons.find(l=>l.id===lessonId)!;
 const [code,setCode]=useState(lessons[0].example);
 const [output,setOutput]=useState<number[]|null>(null);
 const [feedback,setFeedback]=useState('');
 const [passed,setPassed]=useState<string[]>([]);
 const change=(value:string)=>{setCode(value);setOutput(null);setFeedback('')};
 const choose=(id:string)=>{setLessonId(id);change(lessons.find(l=>l.id===id)!.example)};
 const run=()=>{
  try{setOutput(runQPH(code).output);const result=assessLesson(lessonId,code);setFeedback(result.feedback+' (Output check only.)');if(result.passed)setPassed(old=>old.includes(lessonId)?old:[...old,lessonId])}
  catch{setOutput(null);setFeedback('Check your instruction, number and variable spelling. Each instruction goes on its own line.')}
 };
 return <section aria-label="Free QPH coding classroom" style={{display:'grid',gap:12,padding:16,border:'1px solid #7494bb',borderRadius:12}}>
 <h2>Quantum Paleo Hebrew — Free Coding Classroom</h2>
 <p>No previous coding experience required. Learn one instruction at a time with the original QPH v0.1 interpreter. Modern experimental language using Paleo-Hebrew-compatible visual symbols; not an ancient programming system.</p>
 <p>Instructor: NOVA guided exercises. This is a local scripted classroom, not a live AI tutor. No account, payment or credential required.</p>
 <dl><dt>𐤀 Aleph / LET</dt><dd>Give a variable a number.</dd><dt>𐤁 Beth / ADD</dt><dd>Add two numbers and store the result.</dd><dt>𐤂 Gimel / PRINT</dt><dd>Show the result.</dd></dl>
 <label htmlFor="qph-lesson">Choose a beginner lesson</label><select id="qph-lesson" style={large} value={lessonId} onChange={e=>choose(e.target.value)}>{lessons.map(l=><option key={l.id} value={l.id}>{l.title}</option>)}</select>
 <h3>{lesson.title}</h3><p>{lesson.prompt}</p>
 <div style={{display:'flex',flexWrap:'wrap',gap:8}}>{['𐤀','𐤁','𐤂'].map((symbol,i)=><button key={symbol} type="button" style={large} aria-label={'Append '+['Aleph','Beth','Gimel'][i]} onClick={()=>change((code.length?code+'\n':'')+symbol+' ')} disabled={code.length>8180}>{symbol} {['LET','ADD','PRINT'][i]}</button>)}</div>
 <label htmlFor="qph-code">Your QPH code (Hebrew symbols or English commands)</label><textarea id="qph-code" dir="ltr" maxLength={8192} rows={7} value={code} onChange={e=>change(e.target.value)} style={{fontFamily:'monospace',fontSize:18,width:'100%',boxSizing:'border-box'}}/>
 <button type="button" style={large} onClick={run}>Run QPH code</button><button type="button" style={large} onClick={()=>change(lesson.example)}>Restore lesson example</button>
 {output!==null&&<div><h4>Program output</h4><pre aria-label="QPH program output">{output.length?output.join('\n'):'No output'}</pre></div>}
 <p role="status">{feedback||'Press Run to see what your code does.'}</p><p>{passed.length}/{lessons.length} lesson output checks passed this session. Explain your code to a mentor before receiving a credential.</p>
 <button type="button" style={large} disabled={lessonId===lessons[lessons.length-1].id} onClick={()=>choose(lessons[lessons.findIndex(l=>l.id===lessonId)+1].id)}>Next lesson</button>
 </section>
}
