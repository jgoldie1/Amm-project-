// Simulation only. Never use client state as authentication or real hiring authority.
export const recruitmentStages=Object.freeze(['draft','submitted','human-review','interview','closed','withdrawn'])
export function nextRecruitmentStage(stage,action,actor){
 if(!recruitmentStages.includes(stage))return null
 if(actor==='candidate'&&action==='withdraw'&&!['closed','withdrawn'].includes(stage))return 'withdrawn'
 if(actor==='candidate'&&stage==='draft'&&action==='submit')return 'submitted'
 if(actor==='human-recruiter'&&stage==='submitted'&&action==='review')return 'human-review'
 if(actor==='human-recruiter'&&stage==='human-review'&&action==='invite')return 'interview'
 if(actor==='human-recruiter'&&['human-review','interview'].includes(stage)&&action==='close')return 'closed'
 return null
}
