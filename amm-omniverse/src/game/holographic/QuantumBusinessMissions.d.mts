export const BUSINESS_MISSION_TYPES:readonly {id:string;label:string}[]
export const BUSINESS_MISSION_GATES:readonly string[]
export const BUSINESS_MISSION_POLICY:{readonly previewOnly:true;readonly sponsoredLabelRequired:true;readonly livePublished:false;readonly canCharge:false;readonly canRedeem:false;readonly verifiedVisit:false;readonly gpsCollected:false;readonly personalTargeting:false;readonly randomPaidRewards:false}
export type MissionInput={type:string;business:string;title:string;terms:string;start:string;end:string;limit:number}
export function prepareBusinessMission(input:MissionInput):MissionInput & typeof BUSINESS_MISSION_POLICY & {label:string;homeAlternative:true;missing:string[]}
export function estimateBusinessMission(input:{impressions:number;clicks:number;simulatedCompletions:number}):{impressions:number;clicks:number;simulatedCompletions:number;clickRate:number;completionRate:number;verifiedVisits:null;verifiedPurchases:null;verifiedRedemptions:null;forecast:false;synthetic:true}
export function assessBusinessMission(evidence?:string[]):typeof BUSINESS_MISSION_POLICY & {missing:string[];reviewReady:boolean;serverApprovalRequired:true}
