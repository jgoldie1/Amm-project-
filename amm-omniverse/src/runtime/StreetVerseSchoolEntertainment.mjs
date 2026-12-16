import {createSchoolWorld,SCHOOL_TEMPLATES} from './StreetVerseSchoolNetwork.mjs';
// Fictional career roles; no student identity, school schedule or likeness stored here.
export const CAREER_ROLES=Object.freeze([
 Object.freeze({id:'student-broadcaster',missions:['sports-commentary','studio-interview','original-game-show','private-audition'],services:['isaiah-ai-tv','starverse','who-wants-to-be-a-star']}),
 Object.freeze({id:'student-musician-athlete',missions:['soccer-training','wrestling-practice','record-original-song','private-performance'],services:['aniyah-64-track-studio','musicverse','starverse']}),
 Object.freeze({id:'student-track-athlete',missions:['track-training','pole-vault-practice','sports-interview'],services:['sportverse','isaiah-ai-tv']})
]);
export function createHolidayDemoPlan({schoolId='belleville-west-inspired',roleId}={}){
 const school=SCHOOL_TEMPLATES.find(s=>s.id===schoolId),role=CAREER_ROLES.find(r=>r.id===roleId);
 if(!school||!role)throw Error('Unknown fictional demo selection');
 return {world:createSchoolWorld(school),role:structuredClone(role),targetDate:'2026-12-25',privatePreview:true,required:['original-campus-geometry','playable-character-and-animation','verified-private-likeness-permission','mission-completion','verified-service-navigation','mobile-regression','physical-device-review'],publicBroadcastAuthorized:false,realAuditionSubmissionAuthorized:false,purchasesAuthorized:false,releaseCertified:false};
}
