export const arena=Object.freeze({id:'soul-ascension-arena-chicago',brand:'Soul Ascension',virtual:true,physicalVenueVerified:false,dimensions:{width:32,depth:24,height:10},zones:[{id:'main-stage',x:0,z:-7,width:16,depth:7},{id:'dance-runway',x:0,z:1,width:5,depth:9},{id:'dj-booth',x:-11,z:-7,width:4,depth:4},{id:'host-desk',x:11,z:-7,width:4,depth:4},{id:'team-a',x:-10,z:0,width:5,depth:4},{id:'team-b',x:10,z:0,width:5,depth:4},{id:'audience-left',x:-10,z:7,width:8,depth:6},{id:'audience-right',x:10,z:7,width:8,depth:6},{id:'accessible-view',x:0,z:9,width:5,depth:3}],viewModes:['desktop','mobile','ar-preview','vr-preview','broadcast'],neonPalette:['#73f8ff','#e85dce','#f6c86b']});
export function performanceReadiness(e={}){
 const required=['performerConsent','musicRights','recordingRights','moderationReady','streamAuthenticated','deviceTestPassed','accessibilityTestPassed'];
 const missing=required.filter(k=>e[k]!==true);
 return {missing,eligibleForOperatorReview:missing.length===0,liveStarted:false,arCertified:false,vrCertified:false};
}
export const familyRounds=Object.freeze([
 {id:'fr1',prompt:'Name something you might bring to a family picnic.',answers:[['food',30],['blanket',25],['drinks',20],['games',15],['chairs',10]]},
 {id:'fr2',prompt:'Name something people do before a music performance.',answers:[['rehearse',30],['warm up',25],['check sound',20],['dress',15],['stretch',10]]},
 {id:'fr3',prompt:'Name a place where families learn together.',answers:[['library',30],['museum',25],['school',20],['home',15],['park',10]]}
].map(r=>Object.freeze({...r,answers:Object.freeze(r.answers.map(Object.freeze))})));
export function startFamilyRound(id){if(!familyRounds.some(r=>r.id===id))throw Error('unknown_round');return {id,team:'A',scores:{A:0,B:0},strikes:0,revealed:[],finished:false,practiceOnly:true};}
export function submitFamilyAnswer(state,answer){
 const r=familyRounds.find(r=>r.id===state?.id);
 if(!r||state.finished||!['A','B'].includes(state.team)||!Array.isArray(state.revealed)||typeof answer!=='string'||answer.length>80)throw Error('invalid_round');
 const key=answer.trim().toLowerCase().replace(/\s+/g,' ');
 const hit=r.answers.find(([a])=>a===key);
 if(hit&&state.revealed.includes(key))return {...state,last:'already_revealed'};
 const next={...state,scores:{...state.scores},revealed:[...state.revealed]};
 if(hit){next.revealed.push(key);next.scores[state.team]+=hit[1];next.last='correct';}
 else{next.strikes++;next.last='strike';if(next.strikes===3){next.strikes=0;next.team=state.team==='A'?'B':'A';}}
 next.finished=next.revealed.length===r.answers.length;
 return next;
}
