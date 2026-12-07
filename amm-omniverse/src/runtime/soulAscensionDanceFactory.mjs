import {recoverAnimation} from './quantumAnimationRecovery.mjs';
import {formationTimeline,performanceReleaseAllowed} from './streetversePerformanceAcademy.mjs';
const eras=[
 [1950,['jitterbug','bop','stroll','rock-and-roll partner dance','hand jive'],104],
 [1960,['twist','mashed potato','pony','jerk','swim dance'],112],
 [1970,['locking','robot','hustle','disco social dance','bump'],116],
 [1980,['popping','breaking','electric boogie','running man','freestyle'],110],
 [1990,['new jack swing','hip-hop social dance','Chicago stepping','house dance','party line dance'],112],
 [2000,['Chicago footwork','krump','hip-hop club dance','shuffle dance','line dance'],124],
 [2010,['Afrobeats social dance','litefeet','dancehall social dance','viral dance','house freestyle'],118],
 [2020,['short-form dance','Amapiano social dance','global fusion','seated dance','Chicago heritage fusion'],120]
];
const profiles=['groove','call-response','syncopation','showcase','formation'];
// 8 era groups * 5 reference themes * 5 original arrangement profiles * 2 or 3 tempos = 500.
const rows=[];
for(const [decade,references,base] of eras)for(const [r,reference] of references.entries())for(const [p,profile] of profiles.entries()){
 const variants=(r+p)%2===0?3:2;
 for(let v=0;v<variants;v++)rows.push({id:'SA-DANCE-'+String(rows.length+1).padStart(3,'0'),decade,reference,profile,variant:v,bpm:base+(v-1)*8+p,kind:'original-procedural-variation',historicalAccuracyVerified:false,visualCertified:false});
}
// Alternating 13/12 per theme produces 504 across all eras; cap uniformly at 500.
export const soulAscensionRoutines=Object.freeze(rows.slice(0,500).map(Object.freeze));
const bones=[['Hips',null,[0,1,0]],['Spine',0,[0,.2,0]],['Head',1,[0,.45,0]],['LeftArm',1,[-.22,.32,0]],['LeftForeArm',3,[-.3,0,0]],['RightArm',1,[.22,.32,0]],['RightForeArm',5,[.3,0,0]],['LeftUpLeg',0,[-.12,0,0]],['LeftLeg',7,[0,-.45,0]],['LeftFoot',8,[0,-.45,0]],['RightUpLeg',0,[.12,0,0]],['RightLeg',10,[0,-.45,0]],['RightFoot',11,[0,-.45,0]]];
export function buildSoulAscensionRoutine(id,{seatedMode=false,performers=1}={}){
 const row=soulAscensionRoutines.find(r=>r.id===id);if(!row)throw Error('unknown_dance');
 const serial=Number(id.slice(-3)),profile=profiles.indexOf(row.profile),theme=eras.find(x=>x[0]===row.decade)[1].indexOf(row.reference);
 const steps=Array.from({length:16},(_,beat)=>({beat,timeSeconds:beat*60/row.bpm,action:['left-groove','right-groove','arm-isolation','rhythm-hold'][(beat+profile+theme)%4]}));
 const joints=bones.map(([name,parent,translation],i)=>({name,parent,translation,frames:Array.from({length:33},(_,k)=>{
 const t=k/32,phase=2*Math.PI*t*(2+profile),envelope=Math.sin(Math.PI*t),axis=i>=7?0:i===2?1:2;
 let angle=envelope*Math.sin(phase+i*.43+theme*.32+row.variant*.23)*(i>=7?.17:i>=3?.36:.09)*(1+(serial%11)/30);
 if(seatedMode&&i>=7)angle=0;
 const rotation=[0,0,0,Math.cos(angle/2)];rotation[axis]=Math.sin(angle/2);
 return {time:t*16*60/row.bpm,rotation};
 })}));
 const result=recoverAnimation({name:row.id+' original dance prototype',joints});
 return {routine:row,glb:result.bytes,sha256:result.artifactDigest,regression:result.verified,formation:formationTimeline({steps,performers,spacing:0}),seatedMode,visualCertified:false,productionCertified:false};
}
export const soulAscensionStudio=Object.freeze({id:'soul-ascension-chicago-studio',city:'Chicago',venueConcept:'Caplex / studio name pending founder confirmation',brand:'Soul Ascension',format:'independent dance and music television concept',zones:['arrival','audience seating','dance runway','performance stage','DJ booth','interview lounge','rehearsal academy','recording studio','control room','accessible dressing room'],segments:['opening groove','era spotlight','original dance line','artist showcase','dance challenge','interview','closing credits'],affiliationVerified:false,physicalVenueBooked:false});
export function prepareSoulAscensionEpisode({routineIds,rights={}}={}){
 if(!Array.isArray(routineIds)||!routineIds.length||routineIds.length>30||!routineIds.every(id=>soulAscensionRoutines.some(r=>r.id===id)))throw Error('invalid_episode_routines');
 return {studio:soulAscensionStudio.id,routineIds:[...routineIds],segments:[...soulAscensionStudio.segments],releaseAllowed:performanceReleaseAllowed(rights),broadcastStarted:false,venueBooked:false};
}
