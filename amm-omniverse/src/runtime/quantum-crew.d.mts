export type CrewMode='founder'|'market'
export type CrewPosition='support'|'challenge'|'abstain'
export interface CrewReport {summary:string;evidence:string[];position:CrewPosition}
export interface CrewResult extends CrewReport {role:string;status:'reported'|'blocked'}
export const CREW_ROLES:Readonly<Record<CrewMode,readonly string[]>>
export function runQuantumCrew(input:{mode?:CrewMode;task:string;workers:Record<string,(input:{role:string;task:string;prior:readonly CrewResult[];signal:AbortSignal})=>CrewReport|Promise<CrewReport>>;timeoutMs?:number}):Promise<{mode:CrewMode;results:CrewResult[];disposition:'REVIEW_READY'|'WAIT';evidenceIndependentlyVerified:false;executionAuthorized:false;tradeAuthorized:false;externalSendAuthorized:false;requiresHumanReview:true}>
