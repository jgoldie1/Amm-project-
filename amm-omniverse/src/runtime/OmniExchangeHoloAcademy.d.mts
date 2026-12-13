import type {replayPracticeBot} from './OmniExchangePracticeBot.mjs'
export const HOLO_MISSIONS:ReadonlyArray<Readonly<{id:string;title:string;question:string;options:readonly string[];answer:number;feedback:string;xp:number}>>;
export function reviewHoloMission(completed:readonly string[],missionId:string,answer:number):{completed:string[];correct:boolean;feedback:string;xp:number;cashValueMinor:0;realTrading:false;credentialAwarded:false};
export function holoMarketReplay(market:'stock'|'forex'):{market:'stock'|'forex';prices:number[];replay:ReturnType<typeof replayPracticeBot>;source:'synthetic-education';realTrading:false};
