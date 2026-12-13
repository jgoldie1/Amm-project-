import {planPurpose,type PurposeId} from './QuantumPurposeRouter.ts'
// Explicit, review-only lanes; real partner, volunteer, emergency and ledger operations remain human-authorized.
export const KINGDOM_COORDINATION_LANES={
 needs:{name:'Kingdom Needs Intelligence',purpose:'ai-cafe',goal:'Review aggregate unmet resource needs and prioritize a documented service plan',evidence:'Deduplicated need counts, capacity and eligibility criteria'},
 partners:{name:'Kingdom Partner Network',purpose:'ai-cafe',goal:'Prepare partner due diligence and consent review',evidence:'Verified organization identity, contact permission and agreement'},
 logistics:{name:'Kingdom Logistics Intelligence',purpose:'numerica',goal:'Review transport capacity, delivery requirements and cost estimates',evidence:'Verified carrier, capacity, quote and delivery records'},
 waste:{name:'Kingdom Waste Guardian',purpose:'ai-cafe',goal:'Review resource holds, stock rotation and avoidable waste',evidence:'Lot records, use-by dates, storage checks and documented disposal'},
 volunteers:{name:'Kingdom Volunteer Network',purpose:'ai-cafe',goal:'Prepare accessible volunteer roles and supervision requirements',evidence:'Opt-in consent, role suitability, safety and supervision'},
 preparedness:{name:'Kingdom Emergency Response',purpose:'ai-cafe',goal:'Prepare non-emergency community preparedness and resource readiness review',evidence:'Approved preparedness plan and responsible local authority'},
 accountability:{name:'Kingdom Accountability Ledger',purpose:'qocb',goal:'Review aggregate resource evidence, reconciliation and access permissions',evidence:'Reviewed records, reconciliation and approved retention policy'}
} as const satisfies Record<string,{name:string;purpose:PurposeId;goal:string;evidence:string}>
export type CoordinationLane=keyof typeof KINGDOM_COORDINATION_LANES
export function prepareKingdomCoordination(lane:CoordinationLane){
 if(!Object.prototype.hasOwnProperty.call(KINGDOM_COORDINATION_LANES,lane))throw Error('Unknown coordination lane')
 const definition=KINGDOM_COORDINATION_LANES[lane]
 const workforce=planPurpose({purposeId:definition.purpose,taskId:'kingdom-'+lane,goal:definition.goal})
 return {lane,definition,workforce,status:'REVIEW_DRAFT' as const,evidenceVerified:false,partnerContacted:false,volunteerAssigned:false,emergencyDispatched:false,ledgerWritten:false,spendingAllowed:false,externalExecutionAllowed:false}
}
