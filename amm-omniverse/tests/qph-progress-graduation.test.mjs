import test from 'node:test';
import assert from 'node:assert/strict';
import {LETTER_QUESTS,WORD_QUESTS} from '../src/lib/qph/qphCodeQuest.ts';
import {exportQuestProgress,importQuestProgress,saveQuestProgress,loadQuestProgress,clearQuestProgress} from '../src/lib/qph/qphQuestProgress.ts';
import {reviewGraduation} from '../src/lib/qph/qphGraduationReview.ts';
const answers=[...LETTER_QUESTS.map(q=>({id:q.id,answer:q.modern})),...WORD_QUESTS.map(q=>({id:q.id,answer:q.meaning})),{id:'aleph',answer:'𐤀 score 7\n𐤂 score'},{id:'beth',answer:'𐤀 a 20\n𐤁 total a 22\n𐤂 total'},{id:'gimel',answer:'𐤀 answer 100\n𐤂 answer'}];
test('portable progress is revalidated and forged XP is ignored',()=>{
 const raw=exportQuestProgress(answers);
 assert.deepEqual(importQuestProgress(raw),answers);
 assert.deepEqual(importQuestProgress(JSON.stringify({...JSON.parse(raw),xp:99999})),answers);
 for(const patch of [{curriculum:'wrong'},{submissions:[answers[0],answers[0]]},{submissions:[{id:'letter-0',answer:'ב'}]}])assert.throws(()=>importQuestProgress(JSON.stringify({...JSON.parse(raw),...patch})));
 assert.throws(()=>importQuestProgress(' '.repeat(65537)));
});
test('device storage saves restores clears and fails safely',()=>{
 const map=new Map(),store={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
 assert.equal(saveQuestProgress(store,answers),true);
 assert.deepEqual(loadQuestProgress(store).submissions,answers);
 assert.equal(clearQuestProgress(store),true);
 assert.deepEqual(loadQuestProgress(store).submissions,[]);
 assert.equal(saveQuestProgress(null,answers),false);
 const blocked={getItem(){throw Error('blocked')}};
 assert.equal(loadQuestProgress(blocked).rejected,true);
});
test('graduation requires complete practice and genuine expected code',()=>{
 const a={script:'ל',word:'Book',logic:'13',code:'𐤀 x 12\n𐤁 y x 9\n𐤂 y'};
 const r=reviewGraduation(answers,a);
 assert.equal(r.passed,4);
 assert.equal(r.disposition,'READY_FOR_MENTOR_REVIEW');
 for(const key of ['identityVerified','assessmentProctored','mentorApproved','credentialIssued','accredited'])assert.equal(r[key],false);
 assert.equal(reviewGraduation(answers,{...a,code:'PRINT 21'}).passed,3);
 assert.throws(()=>reviewGraduation(answers.slice(1),a));
});
