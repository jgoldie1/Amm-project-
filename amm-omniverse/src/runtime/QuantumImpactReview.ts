// Aggregate impact planning only. No personally identifying data, employment decision or verification authority.
export const IMPACT_PROGRAMS=Object.freeze({
 education:{label:'Education and skills',outcome:'Learners completing reviewed practice'},
 workforce:{label:'Workforce preparation',outcome:'Participants completing supervised preparation'},
 enterprise:{label:'Entrepreneurship',outcome:'Participants completing a reviewed business plan'},
 accessibility:{label:'Accessibility',outcome:'Participants completing accessible technology practice'},
 community:{label:'Community service',outcome:'Participants receiving a documented service'}
} as const)
export type ImpactProgram=keyof typeof IMPACT_PROGRAMS
export function reviewImpact(input:{program:ImpactProgram;mode:'simulation'|'operator-reported';participants:number;completed:number;costMinor:number;target:number}){
 if(!input||!Object.prototype.hasOwnProperty.call(IMPACT_PROGRAMS,input.program)||!['simulation','operator-reported'].includes(input.mode))throw Error('Unknown impact program or mode')
 const {participants,completed,costMinor,target}=input
 if(![participants,completed,target].every(n=>Number.isSafeInteger(n)&&n>=0&&n<=1000000)||completed>participants||target<1||!Number.isSafeInteger(costMinor)||costMinor<0||costMinor>100000000000)throw Error('Invalid aggregate counts or cost')
 return {program:input.program,mode:input.mode,participants,completed,costMinor,target,
 completionRate:participants?completed/participants:null,costPerCompletionMinor:completed?Math.ceil(costMinor/completed):null,
 targetReached:completed>=target,independentlyVerified:false,realOutcomeCertified:false,employmentGuaranteed:false,publicationAuthorized:false,transferAuthorized:false,
 evidenceRequired:['reviewed aggregate records','deduplicated participant counts','documented completion criteria','reconciled program costs','responsible human review']}
}
