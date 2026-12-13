import type {replayPracticeBot} from './OmniExchangePracticeBot.mjs'
export const FACTORY_SCENARIOS:readonly string[];
export type BotConfiguration={market:'stock'|'forex';fastWindow:number;slowWindow:number;allocationBps:number;drawdownLimitBps:number;feeBps:number};
export function compareBotDesign(config:BotConfiguration):{configuration:BotConfiguration;results:Array<ReturnType<typeof replayPracticeBot>&{scenario:string}>;synthetic:true;liveReady:false;orderAuthorized:false;brokerConnected:false;credentialAwarded:false};
