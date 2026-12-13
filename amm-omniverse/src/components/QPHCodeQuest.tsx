import {useRef,useState} from 'react';
import {questBrowserStore,loadQuestProgress,saveQuestProgress,clearQuestProgress,importQuestProgress,exportQuestProgress} from '../lib/qph/qphQuestProgress';
import {LETTER_QUESTS,WORD_QUESTS,CODING_QUESTS,assessCodeQuest,reviewCodeQuest,exportCodeQuestCompletion,renderCodeQuestPracticeCertificate,type QuestSubmission} from '../lib/qph/qphCodeQuest';
import QuantumHoloQphPad from './QuantumHoloQphPad';
import QPHNovaInstructor from './QPHNovaInstructor';
import QPHGraduationReview from './QPHGraduationReview';
import {applyHoloQphKey} from '../lib/qph/holoInput';
type Track='letters'|'words'|'coding';
const btn={minHeight:48,padding:10,borderRadius:8,touchAction:'manipulation'} as const;
export default function QPHCodeQuest(){
 const [track,setTrack]=useState<Track>('letters');
 const [index,setIndex]=useState(0);
 const [initial]=useState(()=>loadQuestProgress(questBrowserStore()));
 const [submissions,setSubmissions]=useState<QuestSubmission[]>(initial.submissions);
 const [saveStatus,setSaveStatus]=useState(initial.rejected?'Saved progress could not be read. Import a backup if available.':initial.available?'Device-local progress loaded.':'Device storage unavailable. Export a backup.');
 const generation=useRef(0);
 const commit=(next:QuestSubmission[])=>{generation.current++;setSubmissions(next);setSaveStatus(saveQuestProgress(questBrowserStore(),next)?'Progress saved on this device.':'Progress is in memory only. Export a backup.');};
 const restore=async(file:File)=>{const ticket=++generation.current;try{if(file.size>65536)throw Error('Oversized backup');const next=importQuestProgress(await file.text());if(ticket!==generation.current)return;commit(next);setFeedback('Validated backup restored.');}catch{if(ticket===generation.current)setSaveStatus('Backup rejected. Current progress preserved.');}};
 const [code,setCode]=useState(CODING_QUESTS[0].starter+'\n');
 const [feedback,setFeedback]=useState('');
 const progress=reviewCodeQuest(submissions);
 const letter=LETTER_QUESTS[index],word=WORD_QUESTS[index],coding=CODING_QUESTS[index];
 const total=track==='letters'?LETTER_QUESTS.length:track==='words'?WORD_QUESTS.length:CODING_QUESTS.length;
 const id=track==='letters'?letter.id:track==='words'?word.id:coding.id;
 const cleared=submissions.some(s=>s.id===id);
 const submit=(answer:string)=>{
  if(!assessCodeQuest(id,answer)){setFeedback('Not yet. Review the lesson and try again. No XP lost.');return}
  if(!submissions.some(s=>s.id===id))commit([...submissions,{id,answer}]);setFeedback('Quest completed! Progress recorded.');
 };
 const move=(t:Track,i:number)=>{setTrack(t);setIndex(i);setFeedback('');if(t==='coding')setCode(CODING_QUESTS[i].starter+'\n')};
 const next=()=>{if(index+1<total)move(track,index+1);else if(track==='letters')move('words',0);else if(track==='words')move('coding',0)};
 const backup=()=>{const url=URL.createObjectURL(new Blob([exportQuestProgress(submissions)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='qph-codequest-progress.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
 const download=(certificate=false)=>{const data=certificate?renderCodeQuestPracticeCertificate(submissions):exportCodeQuestCompletion(submissions);const url=URL.createObjectURL(new Blob([data],{type:certificate?'text/html':'application/json'}));const a=document.createElement('a');a.href=url;a.download=certificate?'qph-practice-certificate.html':'qph-codequest-practice-completion.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
 return <section aria-label="QPH Hebrew CodeQuest" style={{display:'grid',gap:12,padding:16,border:'1px solid #7494bb',borderRadius:12,minWidth:0}}>
 <h2>QPH Hebrew CodeQuest</h2><p>Learn Paleo-Hebrew-compatible letters, modern Hebrew vocabulary and QPH coding. Letter shapes use the Unicode Phoenician block; word mappings are consonantal writing exercises, not verified ancient spellings. Modern readings are introductory transliterations.</p>
 <p aria-label="CodeQuest progress">{progress.passed}/{progress.total} quests · {progress.xp} XP</p><progress aria-label="Quest completion" value={progress.passed} max={progress.total}/><p>Alphabet {progress.letters}/22 · Vocabulary {progress.words}/5 · Coding {progress.coding}/3</p>
 <div style={{display:'flex',flexWrap:'wrap',gap:8}}>{(['letters','words','coding'] as const).map(t=><button key={t} type="button" style={btn} aria-pressed={track===t} onClick={()=>move(t,0)}>{t==='letters'?'Alphabet world':t==='words'?'Vocabulary world':'Coding world'}</button>)}</div>
 <h3>Quest {index+1} of {total}</h3>
 <QPHNovaInstructor topic={progress.completed?'complete':track==='letters'?'alphabet':track==='words'?'vocabulary':'coding'}/>
 {track==='letters'&&<><p><span style={{fontSize:40}}>{letter.paleo}</span> — {letter.name}</p><p>Choose the corresponding modern Hebrew letter.</p><div style={{display:'flex',gap:8,flexWrap:'wrap'}}>{letter.options.map(c=><button key={c} type="button" style={{...btn,fontSize:30,minWidth:64}} onClick={()=>submit(c)}>{c}</button>)}</div></>}
 {track==='words'&&<><p style={{fontSize:28}} dir="rtl">{word.modern}</p><p>Script-mapping practice: <span style={{fontSize:25}} dir="rtl">{word.paleo}</span> · Modern reading: {word.reading}</p><p>Choose the English meaning.</p><div style={{display:'flex',gap:8,flexWrap:'wrap'}}>{word.options.map(c=><button key={c} type="button" style={btn} onClick={()=>submit(c)}>{c}</button>)}</div></>}
 {track==='coding'&&<><h4>{coding.title}</h4><p>{coding.prompt}</p><label htmlFor="codequest-source">Quest code</label><textarea id="codequest-source" dir="ltr" rows={6} maxLength={8192} value={code} onChange={e=>{setCode(e.target.value);setFeedback('')}} style={{width:'100%',boxSizing:'border-box',fontFamily:'monospace',fontSize:18}}/><QuantumHoloQphPad onKey={key=>{try{setCode(applyHoloQphKey(code,key).source);setFeedback('')}catch{setFeedback('Source limit reached.')}}} onRun={()=>submit(code)}/><button type="button" style={btn} onClick={()=>submit(code)}>Check quest program</button></>}
 <p role="status">{feedback|| (cleared?'Already completed. Practice again anytime.':'Complete this quest to earn XP.')}</p>
 <div style={{display:'flex',gap:8,flexWrap:'wrap'}}><button type="button" style={btn} disabled={index===0} onClick={()=>move(track,index-1)}>Previous quest</button><button type="button" style={btn} disabled={!cleared||(track==='coding'&&index===total-1)} onClick={next}>Next quest</button></div>
 <h3>Learning badges</h3><p>{progress.badges.join(' · ')||'Complete a learning world to earn a badge.'}</p>
 <button type="button" style={btn} disabled={!progress.completed} onClick={()=>download()}>Download practice completion record</button><button type="button" style={btn} disabled={!progress.completed} onClick={()=>download(true)}>Download printable practice certificate</button><p>XP is educational only, not money or blockchain tokens. Progress is saved locally when browser storage is available. It is not synchronized to a student account. Completion is a local self-assessment, not an independently verified or accredited credential. Mentor review and identity verification are required before issuing a formal certificate.</p>
 {progress.completed&&<QPHGraduationReview submissions={submissions}/>}
 <p aria-label="Progress storage status">{saveStatus}</p><button type="button" style={btn} onClick={backup}>Export progress backup</button><label htmlFor="codequest-backup">Import progress backup (replaces current progress)</label><input id="codequest-backup" type="file" accept=".json,application/json" onChange={e=>{const file=e.currentTarget.files?.[0];if(file&&window.confirm('Replace current progress? Export a backup first.'))void restore(file);e.currentTarget.value=''}}/>
 <button type="button" style={btn} onClick={()=>{if(window.confirm('Reset saved CodeQuest progress on this device?')){generation.current++;setSubmissions([]);setSaveStatus(clearQuestProgress(questBrowserStore())?'Saved progress cleared.':'In-memory progress cleared; device storage could not be cleared.');move('letters',0)}}}>Reset quest progress</button>
 </section>
}
