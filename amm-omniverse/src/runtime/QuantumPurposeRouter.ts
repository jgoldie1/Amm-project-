import {planHoloGPTWorkforce} from './HoloGPTWorkforceRouter.ts'
// Explicit purpose routing to existing human-reviewed workforce. No agent execution.
export const PURPOSES=Object.freeze({
 'ai-cafe':{name:'AI Café',workflow:'operations',beneficiary:'Member or business owner',deliverable:'Reviewed AI team assignment',metric:'Approved assignments completed'},
 'ai-playground':{name:'AI Playground',workflow:'learning',beneficiary:'Learner',deliverable:'Practice and feedback plan',metric:'Practice objectives completed'},
 'hologpt':{name:'HoloGPT',workflow:'engineering',beneficiary:'Research or development team',deliverable:'Evidence-backed research and improvement plan',metric:'Reviewed findings accepted'},
 'jarvis':{name:'JARVIS',workflow:'operations',beneficiary:'Account owner',deliverable:'Personal task plan',metric:'Approved tasks completed'},
 'middleverse':{name:'MiddleVerse',workflow:'sales',beneficiary:'Business owner',deliverable:'Qualified lead and proposal review',metric:'Qualified inquiries converted'},
 'streetverse':{name:'StreetVerse',workflow:'engineering',beneficiary:'Player',deliverable:'Playable mission repair plan',metric:'Verified mission completion'},
 'university':{name:'All American Universities',workflow:'learning',beneficiary:'Student',deliverable:'Learning and assessment plan',metric:'Verified learning objectives'},
 'holohuman':{name:'HoloHuman',workflow:'engineering',beneficiary:'Character creator',deliverable:'Character capability and rig review',metric:'Validated character tests'},
 'holostudios':{name:'HoloStudios',workflow:'content',beneficiary:'Creator',deliverable:'Production draft',metric:'Approved deliverables'},
 'hololab':{name:'HoloLab',workflow:'engineering',beneficiary:'Researcher',deliverable:'Prototype evidence plan',metric:'Reproducible experiments'},
 'numerica':{name:'NuMerica',workflow:'operations',beneficiary:'Device or business customer',deliverable:'Fulfillment readiness review',metric:'Verified fulfilled orders'},
 'holofon':{name:'HoloFon',workflow:'engineering',beneficiary:'Communication participant',deliverable:'Secure connection test plan',metric:'Successful authorized sessions'},
 'asset-foundry':{name:'Quantum Asset Foundry',workflow:'engineering',beneficiary:'Game or media creator',deliverable:'Reusable asset validation plan',metric:'Accepted assets per production cost'},
 'cloud-ide':{name:'Quantum Cloud IDE',workflow:'engineering',beneficiary:'Developer',deliverable:'Accessible development environment review',metric:'Successful isolated builds'},
 'qocb':{name:'Quantum Blockchain',workflow:'engineering',beneficiary:'Authorized record owner',deliverable:'Integrity and authority review',metric:'Verified ledger integrity checks'},
 'appcare':{name:'Quantum AppCare 360',workflow:'engineering',beneficiary:'Application owner',deliverable:'Incident and recovery plan',metric:'Verified recovery tests'},
 'marketplace':{name:'All American Marketplace',workflow:'sales',beneficiary:'Buyer or merchant',deliverable:'Qualified commercial offer review',metric:'Verified fulfilled sales'},
 'faithverse':{name:'FaithVerse',workflow:'learning',beneficiary:'Study participant',deliverable:'Scripture study outline',metric:'Completed study objectives'},
 'omniexchange':{name:'OmniExchange',workflow:'marketResearch',beneficiary:'Research participant',deliverable:'Research or paper simulation review',metric:'Reproducible research results'}
} as const)
export type PurposeId=keyof typeof PURPOSES
export function planPurpose(input:{purposeId:PurposeId;taskId:string;goal:string}){
 if(!input||!Object.prototype.hasOwnProperty.call(PURPOSES,input.purposeId))throw Error('Unknown purpose')
 const purpose=PURPOSES[input.purposeId]
 const plan=planHoloGPTWorkforce({workflow:purpose.workflow,taskId:input.taskId,goal:input.goal,maxSteps:12})
 return {purposeId:input.purposeId,purpose,plan,successMeasured:false,externalExecutionAllowed:false,spendingAllowed:false,agentsExecuted:false}
}
