import {reviewCodeQuest,type QuestSubmission} from './qphCodeQuest.ts';
import {runQPH} from './qph-interpreter.mjs';
export const GRADUATION_QUESTIONS=Object.freeze([
 {id:'script',prompt:'Which modern Hebrew letter corresponds to 𐤋 (Lamed)?',options:['ב','ל','מ','ש']},
 {id:'word',prompt:'What does ספר (sefer) mean?',options:['Water','House','Book','Light']},
 {id:'logic',prompt:'What is the output of 𐤀 n 8, then 𐤁 n n 5, then 𐤂 n?',options:['5','8','13','85']},
 {id:'code',prompt:'Store 12 in x, add 9 into y using x, then display y using the three Paleo-Hebrew QPH commands.',options:[]}
] as const);
export type GraduationAnswers={script:string;word:string;logic:string;code:string};
export function reviewGraduation(practice:QuestSubmission[],answers:GraduationAnswers){
 if(!reviewCodeQuest(practice).completed)throw Error('Complete all introductory practice quests first');
 if(!answers||Object.keys(answers).sort().join(',')!=='code,logic,script,word'||Object.values(answers).some(v=>typeof v!=='string'||v.length>8192))throw Error('Invalid graduation answers');
 let codePassed=false;
 try{
 const lines=answers.code.split(/\r?\n/).map(l=>l.trim()).filter(l=>l&&!l.startsWith('#')).map(l=>l.split(/\s+/u).join(' '));
 const expected=['𐤀 x 12','𐤁 y x 9','𐤂 y'];
 const result=runQPH(answers.code);
 codePassed=lines.length===3&&lines.every((l,i)=>l===expected[i])&&result.output.length===1&&result.output[0]===21;
 }catch{}
 const checks=[{id:'script',passed:answers.script==='ל'},{id:'word',passed:answers.word==='Book'},{id:'logic',passed:answers.logic==='13'},{id:'code',passed:codePassed}];
 const passed=checks.filter(c=>c.passed).length;
 return {schema:'tryamm.qph-graduation-review.v1',checks,passed,total:4,disposition:passed===4?'READY_FOR_MENTOR_REVIEW':'PRACTICE_REQUIRED',identityVerified:false,assessmentProctored:false,mentorApproved:false,credentialIssued:false,accredited:false};
}
