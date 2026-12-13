export const GLOBAL_AGENCY_REGIONS:readonly string[];
export const TALENT_LANES:readonly string[];
export const GLOBAL_LANGUAGES:readonly string[];
export const GLOBAL_CREATOR_DESTINATIONS:readonly string[];
export const DELIVERY_PROFILES:readonly Readonly<{id:string;label:string;targetKbps:number}>[];
export function planGlobalTalentExchange(input:{region:string;lane:string;language:string;platform:string;mode:string;profile:string;captions?:boolean;consent?:boolean}):{region:string;lane:string;language:string;platform:string;mode:string;delivery:{id:string;label:string;targetKbps:number};captionsRequested:boolean;consentSelfReported:boolean;providerCategory:string;tasks:string[];consentVerified:false;providerAuthorized:false;contactAuthorized:false;broadcastAuthorized:false;translationAvailable:false;competitionAuthorized:false;sponsorAgreementVerified:false;settlementAuthorized:false;externalExecution:false};
export function reviewProviderRevenue(records:readonly {platform:string;currency:string;amountMinor:number;reference:string}[]):{totals:{platform:string;currency:string;reportedMinor:number}[];source:'operator-reported-unverified';fxConverted:false;providerVerified:false;payable:false;transferAuthorized:false};
