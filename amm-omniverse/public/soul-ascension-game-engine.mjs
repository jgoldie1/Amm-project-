export const gameModes=Object.freeze(['word-board','black-history','world-history','music-history','dance-timing','memory-match','trivia-team','rhythm-sequence','picture-puzzle','sponsor-challenge']);
export const studioVisuals=Object.freeze({brand:'Soul Ascension',palette:['#100c28','#f6c86b','#73f8ff','#e85dce'],neon:true,splash:'original-animated-title',motionPreference:'respect-reduced-motion',cerealSegment:'optional sponsor breakfast challenge',sponsorDisclosureRequired:true});
const questions=[
 ['bh1','black-history','Which historian co-founded the Association for the Study of Negro Life and History in 1915?',['Carter G. Woodson','Frederick Douglass','W. E. B. Du Bois','James Baldwin'],0],
 ['bh2','black-history','In what year did the Chicago Defender begin publication?',['1895','1905','1925','1955'],1],
 ['bh3','black-history','Which musician is associated with the composition Take the A Train?',['Billy Strayhorn','Scott Joplin','Louis Armstrong','Count Basie'],0],
 ['wh1','world-history','Which civilization built the Great Pyramid of Giza?',['Ancient Egyptians','Romans','Aztecs','Vikings'],0],
 ['wh2','world-history','In which year did Ghana become independent from British colonial rule?',['1945','1957','1963','1975'],1],
 ['wh3','world-history','Which city was the capital of the Byzantine Empire?',['Carthage','Athens','Constantinople','Alexandria'],2]
];
export const historyQuestions=Object.freeze(questions.map(([id,mode,prompt,choices,answer])=>Object.freeze({id,mode,prompt,choices:Object.freeze(choices),answer,reviewRequired:true})));
export function scoreHistory(id,choice){const q=historyQuestions.find(q=>q.id===id);if(!q||!Number.isInteger(choice)||choice<0||choice>=q.choices.length)throw Error('invalid_answer');return {id,correct:choice===q.answer,points:choice===q.answer?100:0,practiceOnly:true};}
const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const points=[1,3,3,2,1,4,2,4,1,8,5,1,3,1,1,3,10,1,1,1,1,4,4,8,4,10];
export function scoreWord(word,rack,dictionary){if(typeof word!=='string'||!/^[A-Z]{2,7}$/.test(word)||typeof rack!=='string'||!/^[A-Z]{7}$/.test(rack)||!(dictionary instanceof Set))throw Error('invalid_word_input');const available=rack.split('');for(const c of word){const i=available.indexOf(c);if(i<0)throw Error('tile_not_available');available.splice(i,1);}if(!dictionary.has(word))throw Error('word_not_in_dictionary');return {word,points:word.split('').reduce((n,c)=>n+points[alphabet.indexOf(c)],0),remaining:available.join(''),practiceOnly:true};}
export function evaluateSponsorPrize({sponsor,contest,participant,result}={}){
 const reasons=[];
 if(!sponsor?.id||sponsor.fundingVerified!==true||sponsor.prizeInventoryVerified!==true)reasons.push('sponsor_not_verified');
 if(!contest?.id||contest.rulesApproved!==true||contest.jurisdictionApproved!==true||contest.freeEntry!==true)reasons.push('contest_not_approved');
 if(!participant?.id||participant.eligible!==true||participant.consentVerified!==true)reasons.push('participant_not_verified');
 if(!result?.id||result.serverVerified!==true||result.duplicate!==false)reasons.push('result_not_verified');
 return {eligibleForHumanReview:reasons.length===0,reasons,automaticAward:false,paymentAuthorized:false,prizeDelivered:false};
}
