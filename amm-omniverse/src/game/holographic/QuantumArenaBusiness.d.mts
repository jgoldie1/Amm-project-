export const ARENA_PACKAGES:readonly {id:string;title:string;players:string;audience:string;features:readonly string[];businessModel:string;status:'proposal-only';checkoutEnabled:false;hardwareCertified:false}[]
export const ARENA_SUPPLIERS:readonly {id:string;name:string;url:string;email:string|null;scope:string;advertisedMOQ:number|null;terms:string;source:string;verifiedQuote:false;approved:false}[]
export const ARENA_GATES:readonly string[]
export function arenaReadiness(id:string,evidence?:string[]):{id:string;missing:string[];reviewReady:boolean;canCharge:false;canActivateVenue:false;serverApprovalRequired:true}
export function estimateArenaDay(input:{players:number;ticketCents:number;sessions:number;occupancyPercent:number;dailyCostCents:number}):{capacity:number;estimatedAdmissions:number;grossCents:number;illustrativeBalanceCents:number;forecast:false;guaranteed:false}
