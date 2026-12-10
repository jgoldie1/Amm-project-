import { MEET_THE_STUBBS_FAMILY_FRIENDS } from './meetTheStubbsFamilyFriends';
const repairs = new Set(['bj-stubbs','jacobie-stubbs','tae-monroe']);
export function unifiedCastProduction(){
 const existing=MEET_THE_STUBBS_FAMILY_FRIENDS.map(p=>({id:p.id,displayName:p.displayName,worlds:[...p.worlds],roles:[...p.roles],referencePolicy:p.referencePolicy,assignment:p.id==='nikki'?'CREATE':repairs.has(p.id)?'REPAIR':'RECOVER_AND_VERIFY',assetVerified:false,playableVerified:false,publishApproved:false}));
 const additions=[{id:'coach',displayName:'Coach',worlds:['StreetVerse','University'],roles:['Sports','Tutorial'],referencePolicy:'original-generated' as const,assignment:'CREATE',assetVerified:false,playableVerified:false,publishApproved:false}];
 const all=[...existing,...additions];
 if(new Set(all.map(p=>p.id)).size!==all.length)throw new Error('Duplicate cast identity');
 return all;
}
