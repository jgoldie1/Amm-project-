export type CareerChoice='A'|'B'|'C'|'D'
export type CareerState={funding:number;ownership:number;reputation:number;knowledge:number;decision:CareerChoice|null}
export const initialCareerState=():CareerState=>({funding:0,ownership:100,reputation:0,knowledge:0,decision:null})
export const CAREER_CHOICES:Record<CareerChoice,{label:string;dialogue:string;funding:number;ownership:number;reputation:number;knowledge:number}>={
 A:{label:'Accept simulated deal',dialogue:'The fictional label funds your next project in exchange for master ownership.',funding:50000,ownership:0,reputation:5,knowledge:0},
 B:{label:'Negotiate ownership',dialogue:'The promoter agrees to discuss a smaller fictional advance and retained ownership.',funding:10000,ownership:100,reputation:5,knowledge:5},
 C:{label:'Remain independent',dialogue:'You keep your masters and build your audience independently.',funding:0,ownership:100,reputation:10,knowledge:5},
 D:{label:'Request contract review',dialogue:'A fictional adviser explains the terms before you commit.',funding:0,ownership:100,reputation:0,knowledge:20}
}
export function applyCareerChoice(state:CareerState,choice:CareerChoice):CareerState{
 if(state.decision!==null)throw new Error('Decision already recorded')
 if(!Object.prototype.hasOwnProperty.call(CAREER_CHOICES,choice))throw new Error('Invalid choice')
 const c=CAREER_CHOICES[choice]
 return {funding:c.funding,ownership:c.ownership,reputation:state.reputation+c.reputation,knowledge:state.knowledge+c.knowledge,decision:choice}
}
