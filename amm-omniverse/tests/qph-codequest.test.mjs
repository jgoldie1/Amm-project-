import test from 'node:test';
import assert from 'node:assert/strict';
import {LETTER_QUESTS,WORD_QUESTS,CODING_QUESTS,assessCodeQuest,reviewCodeQuest,exportCodeQuestCompletion,renderCodeQuestPracticeCertificate} from '../src/lib/qph/qphCodeQuest.ts';
const answers=[...LETTER_QUESTS.map(q=>({id:q.id,answer:q.modern})),...WORD_QUESTS.map(q=>({id:q.id,answer:q.meaning})),{id:'aleph',answer:'𐤀 score 7\n𐤂 score'},{id:'beth',answer:'𐤀 a 20\n𐤁 total a 22\n𐤂 total'},{id:'gimel',answer:'𐤀 answer 100\n𐤂 answer'}];
test('22 letter matches, five vocabulary words, three executable coding challenges',()=>{
 assert.equal(LETTER_QUESTS.length,22);assert.equal(WORD_QUESTS.length,5);assert.equal(CODING_QUESTS.length,3);
 assert.equal(WORD_QUESTS.find(q=>q.id==='shalom').paleo,'𐤔𐤋𐤅𐤌');
 assert.ok(LETTER_QUESTS.every(q=>q.options.length===3&&q.options.includes(q.modern)));
 assert.ok(answers.every(q=>assessCodeQuest(q.id,q.answer)));
});
test('incorrect answers or hardcoded output do not pass a coding quest',()=>{
 assert.equal(assessCodeQuest('letter-0','ב'),false);
 assert.equal(assessCodeQuest('shalom','House'),false);
 assert.equal(assessCodeQuest('beth','𐤂 42'),false);
 assert.equal(assessCodeQuest('beth','LET a 20\nADD total a 22\nPRINT total'),false);
 assert.equal(reviewCodeQuest([{id:'beth',answer:'𐤂 42'}]).xp,0);
});
test('completion points computed from validated distinct answers',()=>{
 const r=reviewCodeQuest(answers);
 assert.equal(r.xp,470);assert.equal(r.passed,30);assert.equal(r.completed,true);assert.equal(r.badges.length,3);
 assert.equal(JSON.parse(exportCodeQuestCompletion(answers)).credentialVerified,false);
 assert.throws(()=>exportCodeQuestCompletion(answers.slice(0,-1)));
 assert.throws(()=>reviewCodeQuest([answers[0],answers[0]]));
 assert.throws(()=>reviewCodeQuest([{id:'fake',answer:'a'}]));
});

test('printable certificate requires all thirty quests and discloses local unverified status',()=>{
 const html=renderCodeQuestPracticeCertificate(answers);
 assert.match(html,/Completed 30 of 30/);assert.match(html,/LOCAL SELF-ASSESSMENT ONLY/);assert.match(html,/Not accredited/);
 assert.throws(()=>renderCodeQuestPracticeCertificate(answers.slice(1)));
});
