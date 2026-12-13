import {BOT_FIXTURES,replayPracticeBot} from './OmniExchangePracticeBot.mjs'
// Local learning achievements only: no cash value, trading volume or profitability rewards.
export const HOLO_MISSIONS=Object.freeze([
 Object.freeze({id:'market-literacy',title:'Market Explorer',question:'What does a synthetic price chart represent?',options:Object.freeze(['A guaranteed forecast','An educational example, not actual market data','A live broker quote']),answer:1,feedback:'Synthetic prices demonstrate concepts without representing real quotes.',xp:100}),
 Object.freeze({id:'risk-literacy',title:'Capital Protector',question:'Can a drawdown halt guarantee your maximum loss?',options:Object.freeze(['Yes, in every market','Yes, if AI controls it','No, prices can gap before the next possible exit']),answer:2,feedback:'A halt is a risk control, not a guarantee against losses.',xp:100}),
 Object.freeze({id:'evidence-literacy',title:'Strategy Auditor',question:'What does one successful synthetic replay prove?',options:Object.freeze(['It shows how a rule behaved on that example only','The strategy will earn real profits','The strategy requires no further testing']),answer:0,feedback:'Reliable evaluation needs appropriate historical data, costs and out-of-sample testing.',xp:100})
])
export function reviewHoloMission(completed,missionId,answer){
 if(!Array.isArray(completed)||completed.length>HOLO_MISSIONS.length||new Set(completed).size!==completed.length||!Array.from(completed).every(id=>HOLO_MISSIONS.some(m=>m.id===id)))throw Error('Invalid local progress')
 const mission=HOLO_MISSIONS.find(m=>m.id===missionId)
 if(!mission||!Number.isInteger(answer)||answer<0||answer>=mission.options.length)throw Error('Invalid mission response')
 const correct=answer===mission.answer
 const next=correct&&!completed.includes(missionId)?[...completed,missionId]:[...completed]
 return {completed:next,correct,feedback:mission.feedback,xp:HOLO_MISSIONS.filter(m=>next.includes(m.id)).reduce((n,m)=>n+m.xp,0),cashValueMinor:0,realTrading:false,credentialAwarded:false}
}
export function holoMarketReplay(market){
 if(!Object.prototype.hasOwnProperty.call(BOT_FIXTURES,market))throw Error('Unknown synthetic market')
 const prices=BOT_FIXTURES[market]
 const replay=replayPracticeBot({prices})
 return {market,prices:[...prices],replay,source:'synthetic-education',realTrading:false}
}
