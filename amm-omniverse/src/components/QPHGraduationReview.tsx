import {useState} from 'react';
import {GRADUATION_QUESTIONS,reviewGraduation,type GraduationAnswers} from '../lib/qph/qphGraduationReview';
import type {QuestSubmission} from '../lib/qph/qphCodeQuest';
import QuantumHoloQphPad from './QuantumHoloQphPad';
import {applyHoloQphKey} from '../lib/qph/holoInput';
const btn={minHeight:48,padding:10,borderRadius:8} as const;
export default function QPHGraduationReview({submissions}:{submissions:QuestSubmission[]}){
 const [answers,setAnswers]=useState<GraduationAnswers>({script:'',word:'',logic:'',code:''});
 const [result,setResult]=useState<ReturnType<typeof reviewGraduation>|null>(null);
 const [error,setError]=useState('');
 const change=(key:keyof GraduationAnswers,value:string)=>{setAnswers(old=>({...old,[key]:value}));setResult(null);setError('')};
 const review=()=>{try{setResult(reviewGraduation(submissions,answers));setError('')}catch{setResult(null);setError('Complete practice quests and check assessment answers.')}};
 const download=()=>{if(result?.disposition!=='READY_FOR_MENTOR_REVIEW')return;const data=JSON.stringify({review:result,practice:submissions,answers,notice:'Unverified local training evidence. A mentor must independently review and verify learner identity before issuing a credential.'},null,2);const url=URL.createObjectURL(new Blob([data],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='qph-mentor-review.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
 return <section aria-label="QPH graduation review" style={{display:'grid',gap:12,border:'1px solid #7494bb',padding:12,borderRadius:12}}>
 <h3>Graduation challenge</h3><p>Complete four independent practice checks to prepare a mentor review packet. This local challenge is not proctored. No formal certificate is issued.</p>
 {GRADUATION_QUESTIONS.map(q=><fieldset key={q.id} style={{display:'grid',gap:8,minWidth:0}}><legend>{q.prompt}</legend>{q.id==='code'?<><label htmlFor="qph-grad-code">Graduation program</label><textarea id="qph-grad-code" dir="ltr" rows={5} maxLength={8192} value={answers.code} onChange={e=>change('code',e.target.value)}/><QuantumHoloQphPad onKey={key=>{try{change('code',applyHoloQphKey(answers.code,key).source)}catch{setError('Code limit exceeded.')}}} onRun={review}/></>:q.options.map(o=><label key={o} style={{display:'flex',alignItems:'center',gap:8,minHeight:48}}><input type="radio" name={'graduation-'+q.id} checked={answers[q.id]===o} onChange={()=>change(q.id,o)}/>{o}</label>)}</fieldset>)}
 <button type="button" style={btn} onClick={review}>Review graduation answers</button>
 {result&&<><p role="status">{result.passed}/{result.total} checks passed · {result.disposition}</p><p>{result.checks.map(c=>c.id+': '+(c.passed?'Pass':'Practice')).join(' · ')}</p></>}
 {error&&<p role="alert">{error}</p>}
 <button type="button" style={btn} disabled={result?.disposition!=='READY_FOR_MENTOR_REVIEW'} onClick={download}>Export mentor review packet</button>
 </section>
}
