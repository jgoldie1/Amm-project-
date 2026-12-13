import {BOT_FIXTURES,replayPracticeBot} from './OmniExchangePracticeBot.mjs'
// Original synthetic stress fixtures, not real market history.
export const FACTORY_SCENARIOS=Object.freeze(['baseline','flat','falling','gap'])
export function compareBotDesign({market,fastWindow,slowWindow,allocationBps,drawdownLimitBps,feeBps}){
 if(!Object.prototype.hasOwnProperty.call(BOT_FIXTURES,market))throw Error('Unsupported practice market')
 const base=BOT_FIXTURES[market]
 const fixtures={baseline:base,flat:base.map(()=>base[0]),falling:base.map((_,i)=>Math.max(1,base[0]-i*Math.ceil(base[0]/50))),gap:base.map((v,i)=>i>=7?Math.max(1,Math.floor(v*.6)):v)}
 const configuration={market,fastWindow,slowWindow,allocationBps,drawdownLimitBps,feeBps}
 const results=FACTORY_SCENARIOS.map(scenario=>({scenario,...replayPracticeBot({prices:fixtures[scenario],fastWindow,slowWindow,allocationBps,drawdownLimitBps,feeBps})}))
 return {configuration,results,synthetic:true,liveReady:false,orderAuthorized:false,brokerConnected:false,credentialAwarded:false}
}
