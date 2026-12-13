import {CODEQUEST_VERSION,assessCodeQuest,reviewCodeQuest,type QuestSubmission} from './qphCodeQuest.ts';
export const QUEST_PROGRESS_KEY='tryamm:qph-codequest:progress:v1';
const LIMIT=65536;
type Store={getItem(key:string):string|null;setItem(key:string,value:string):void;removeItem(key:string):void};
export function exportQuestProgress(submissions:QuestSubmission[]){
 const review=reviewCodeQuest(submissions);
 if(review.passed!==submissions.length)throw Error('Only passing submissions may be saved');
 const raw=JSON.stringify({schema:'tryamm.qph-progress.v1',curriculum:CODEQUEST_VERSION,submissions:submissions.map(({id,answer})=>({id,answer}))});
 if(new TextEncoder().encode(raw).length>LIMIT)throw Error('Progress exceeds backup limit');
 return raw;
}
export function importQuestProgress(raw:string):QuestSubmission[]{
 if(typeof raw!=='string'||raw.length>LIMIT||new TextEncoder().encode(raw).length>LIMIT)throw Error('Progress exceeds import limit');
 const data=JSON.parse(raw);
 if(!data||data.schema!=='tryamm.qph-progress.v1'||data.curriculum!==CODEQUEST_VERSION||!Array.isArray(data.submissions))throw Error('Invalid curriculum backup');
 const review=reviewCodeQuest(data.submissions);
 if(review.passed!==data.submissions.length||!data.submissions.every((s:QuestSubmission)=>assessCodeQuest(s.id,s.answer)))throw Error('Invalid progress answers');
 return data.submissions.map(({id,answer}:QuestSubmission)=>({id,answer}));
}
export function questBrowserStore():Store|null{try{return typeof window==='undefined'?null:window.localStorage}catch{return null}}
export function loadQuestProgress(store:Store|null){
 try{const raw=store?.getItem(QUEST_PROGRESS_KEY);return {submissions:raw?importQuestProgress(raw):[],available:!!store,rejected:false}}catch{return {submissions:[] as QuestSubmission[],available:false,rejected:true}}
}
export function saveQuestProgress(store:Store|null,submissions:QuestSubmission[]){
 try{if(!store)return false;store.setItem(QUEST_PROGRESS_KEY,exportQuestProgress(submissions));return true}catch{return false}
}
export function clearQuestProgress(store:Store|null){
 try{if(!store)return false;store.removeItem(QUEST_PROGRESS_KEY);return true}catch{return false}
}
