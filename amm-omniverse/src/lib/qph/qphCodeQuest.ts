import {HEBREW_KEYS} from './quantumKeyboard.ts';
import {runQPH} from './qph-interpreter.mjs';
export const CODEQUEST_VERSION='qph-codequest-intro-v1';
export const LETTER_QUESTS=Object.freeze(HEBREW_KEYS.map((key,i)=>Object.freeze({id:'letter-'+i,...key,options:Object.freeze([key.modern,HEBREW_KEYS[(i+7)%22].modern,HEBREW_KEYS[(i+14)%22].modern].sort())})));
// Modern Hebrew vocabulary with a mechanical consonantal script mapping.
// Paleo forms here are writing exercises, not evidence of ancient spelling or pronunciation.
const words=[{id:'shalom',modern:'שלום',meaning:'Peace',reading:'shalom'},{id:'bayit',modern:'בית',meaning:'House',reading:'bayit'},{id:'mayim',modern:'מים',meaning:'Water',reading:'mayim'},{id:'sefer',modern:'ספר',meaning:'Book',reading:'sefer'},{id:'or',modern:'אור',meaning:'Light',reading:'or'}];
const finalForms:Record<string,string>={'ך':'כ','ם':'מ','ן':'נ','ף':'פ','ץ':'צ'};
export const WORD_QUESTS=Object.freeze(words.map(w=>Object.freeze({...w,paleo:Array.from(w.modern,c=>HEBREW_KEYS.find(k=>k.modern===(finalForms[c]??c))!.paleo).join(''),options:Object.freeze(words.map(x=>x.meaning).sort())})));
export const CODING_QUESTS=Object.freeze([
 {id:'aleph',title:'Aleph — store a number',prompt:'Use Paleo-Hebrew LET to assign 7 to score, then print score.',starter:'# 𐤀 = LET; 𐤂 = PRINT',expected:7},
 {id:'beth',title:'Beth — calculate a total',prompt:'Store 20 in a. Use Paleo-Hebrew ADD to add a and 22 into total, then print total.',starter:'# 𐤀 = LET; 𐤁 = ADD; 𐤂 = PRINT',expected:42},
 {id:'gimel',title:'Gimel — show the result',prompt:'Assign 100 to answer with LET, then print answer with Paleo-Hebrew PRINT.',starter:'# 𐤀 = LET; 𐤂 = PRINT',expected:100}
] as const);
export type QuestSubmission={id:string;answer:string};
export function assessCodeQuest(id:string,answer:string):boolean{
 if(typeof answer!=='string'||answer.length>8192)return false;
 const letter=LETTER_QUESTS.find(q=>q.id===id);if(letter)return answer===letter.modern;
 const word=WORD_QUESTS.find(q=>q.id===id);if(word)return answer===word.meaning;
 const code=CODING_QUESTS.find(q=>q.id===id);if(!code)return false;
 try{
  const lines=answer.split(/\r?\n/).map(s=>s.trim()).filter(s=>s&&!s.startsWith('#')).map(s=>s.split(/\s+/u).join(' '));
  const expected=id==='aleph'?['𐤀 score 7','𐤂 score']:id==='beth'?['𐤀 a 20','𐤁 total a 22','𐤂 total']:['𐤀 answer 100','𐤂 answer'];
  if(lines.length!==expected.length||lines.some((s,i)=>s!==expected[i]))return false;
  const r=runQPH(answer);return r.output.length===1&&r.output[0]===code.expected;
 }catch{return false}
}
export function reviewCodeQuest(submissions:QuestSubmission[]){
 const total=LETTER_QUESTS.length+WORD_QUESTS.length+CODING_QUESTS.length;
 if(!Array.isArray(submissions)||submissions.length>total||new Set(submissions.map(s=>s?.id)).size!==submissions.length)throw Error('Invalid quest evidence');
 const ids=[...LETTER_QUESTS,...WORD_QUESTS,...CODING_QUESTS].map(q=>q.id);
 if(submissions.some(s=>!s||!ids.includes(s.id)||typeof s.answer!=='string'||s.answer.length>8192))throw Error('Invalid quest submission');
 const passed=submissions.filter(s=>assessCodeQuest(s.id,s.answer)).map(s=>s.id);
 const letters=LETTER_QUESTS.filter(q=>passed.includes(q.id)).length,words=WORD_QUESTS.filter(q=>passed.includes(q.id)).length,coding=CODING_QUESTS.filter(q=>passed.includes(q.id)).length;
 return {curriculum:CODEQUEST_VERSION,letters,words,coding,total,passed:passed.length,xp:letters*10+words*20+coding*50,completed:passed.length===total,badges:[...(letters===22?['Alphabet Explorer']:[]),...(words===5?['Vocabulary Explorer']:[]),...(coding===3?['QPH Code Builder']:[])],identityVerified:false,accredited:false,credentialVerified:false,mentorApproved:false};
}
export function exportCodeQuestCompletion(submissions:QuestSubmission[]){
 const result=reviewCodeQuest(submissions);if(!result.completed)throw Error('Complete all required quests first');
 return JSON.stringify({schema:'tryamm.qph-practice-completion.v1',title:'QPH Hebrew CodeQuest — introductory practice completion',...result,notice:'Local self-assessment record; not an accredited certificate, independently verified credential or evidence of Hebrew fluency.'},null,2);
}

export function renderCodeQuestPracticeCertificate(submissions:QuestSubmission[]){
 const review=reviewCodeQuest(submissions);if(!review.completed)throw Error('Complete all required quests first');
 return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'"><title>QPH practice completion certificate</title><style>body{font:18px/1.55 system-ui;color:#18354b;margin:32px}main{max-width:800px;margin:auto;text-align:center;border:4px double #18354b;padding:40px}h1{font-size:34px}small{display:block;margin-top:30px} @media print{body{margin:0}}</style></head><body><main><p>TRYAMM · All American University learning initiative</p><h1>QPH Hebrew CodeQuest</h1><h2>Certificate of introductory practice completion</h2><p>Completed '+review.passed+' of '+review.total+' learning quests and earned '+review.xp+' practice XP.</p><p>Alphabet recognition · Modern Hebrew vocabulary · Introductory QPH programming</p><p>Alphabet Explorer · Vocabulary Explorer · QPH Code Builder</p><small>LOCAL SELF-ASSESSMENT ONLY — learner identity and achievement have not been independently verified. Not accredited, not a professional qualification, and not proof of Hebrew fluency. Curriculum: '+CODEQUEST_VERSION+'</small></main></body></html>';
}
