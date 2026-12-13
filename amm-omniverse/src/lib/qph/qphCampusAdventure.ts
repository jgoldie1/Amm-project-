import {assessCodeQuest} from './qphCodeQuest.ts';
export const CAMPUS_CODEQUEST_STAGES=[
 {id:'campus-alphabet',zoneId:'GV01',questId:'letter-0',title:'Welcome gate — decode Aleph',prompt:'NOVA: Match 𐤀 to the modern Hebrew letter.',options:['ב','א','ג']},
 {id:'campus-vocabulary',zoneId:'GV05',questId:'shalom',title:'Academic Hall — learn shalom',prompt:'NOVA: What does שלום (shalom) mean?',options:['Book','Water','Peace']},
 {id:'campus-code',zoneId:'GV06',questId:'beth',title:'Athletics field — calculate the score',prompt:'NOVA: Store 20 in a, add a and 22 into total, and print total using Paleo-Hebrew QPH commands.',options:[]}
] as const;
export type CampusPoint={x:number;z:number};
export function campusCheckpointReady(worldReady:boolean,position:CampusPoint|null,target:CampusPoint){
 return worldReady===true&&!!position&&[position.x,position.z,target.x,target.z].every(Number.isFinite)&&Math.hypot(position.x-target.x,position.z-target.z)<=10;
}
export function advanceCampusCodeQuest(index:number,answer:string,worldReady:boolean,position:CampusPoint|null,target:CampusPoint){
 if(!Number.isInteger(index)||index<0||index>CAMPUS_CODEQUEST_STAGES.length)throw Error('Invalid mission stage');
 const stage=CAMPUS_CODEQUEST_STAGES[index];
 const reached=!!stage&&campusCheckpointReady(worldReady,position,target);
 const passed=reached&&assessCodeQuest(stage.questId,answer);
 const next=passed?index+1:index;
 return {next,passed,disposition:!stage?'COMPLETE':!reached?'REACH_CHECKPOINT':!passed?'PRACTICE_REQUIRED':next===CAMPUS_CODEQUEST_STAGES.length?'COMPLETE':'NEXT_CHECKPOINT',educationalOnly:true,financialReward:false,coreXpAwarded:0,credentialIssued:false,positionIndependentlyVerified:false};
}
