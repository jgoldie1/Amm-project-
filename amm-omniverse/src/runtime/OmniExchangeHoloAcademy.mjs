import {BOT_FIXTURES,replayPracticeBot} from './OmniExchangePracticeBot.mjs'
// Local learning achievements only: no cash value, trading volume or profitability rewards.
export const HOLO_MISSIONS=Object.freeze([
 Object.freeze({id:'market-literacy',title:'Market Explorer',question:'What does a synthetic price chart represent?',options:Object.freeze(['A guaranteed forecast','An educational example, not actual market data','A live broker quote']),answer:1,feedback:'Synthetic prices demonstrate concepts without representing real quotes.',xp:100}),
 Object.freeze({id:'risk-literacy',title:'Capital Protector',question:'Can a drawdown halt guarantee your maximum loss?',options:Object.freeze(['Yes, in every market','Yes, if AI controls it','No, prices can gap before the next possible exit']),answer:2,feedback:'A halt is a risk control, not a guarantee against losses.',xp:100}),
 Object.freeze({id:'evidence-literacy',title:'Strategy Auditor',question:'What does one successful synthetic replay prove?',options:Object.freeze(['It shows how a rule behaved on that example only','The strategy will earn real profits','The strategy requires no further testing']),answer:0,feedback:'Reliable evaluation needs appropriate historical data, costs and out-of-sample testing.',xp:100}),
 Object.freeze({...{"id":"bot-engineer","title":"Bot Engineer","question":"Before running a new bot rule, what should you specify?","options":["A guaranteed profit target","Entry rules, costs, exposure limits and test data","Unlimited leverage"],"answer":1,"feedback":"Explicit rules and risk limits make experiments reproducible.","xp":100},options:Object.freeze(["A guaranteed profit target","Entry rules, costs, exposure limits and test data","Unlimited leverage"])}),
 Object.freeze({...{"id":"portfolio-architect","title":"Portfolio Architect","question":"What can diversification do?","options":["Eliminate all losses","Guarantee income","Reduce concentration risk without eliminating market risk"],"answer":2,"feedback":"Different exposures can reduce concentration, but correlations can change.","xp":100},options:Object.freeze(["Eliminate all losses","Guarantee income","Reduce concentration risk without eliminating market risk"])}),
 Object.freeze({...{"id":"economic-navigator","title":"Economic Navigator","question":"How should you evaluate an economic announcement?","options":["Check its source, date, expectations and uncertainty","Treat every headline as an order","Ignore publication dates"],"answer":0,"feedback":"Reliable context matters more than reacting to a headline.","xp":100},options:Object.freeze(["Check its source, date, expectations and uncertainty","Treat every headline as an order","Ignore publication dates"])}),
 Object.freeze({...{"id":"market-analyst","title":"Quantum Market Analyst","question":"How should a strategy be assessed on historical data?","options":["Select only winning observations","Include costs and separate evaluation data","Change the rules after every loss and claim success"],"answer":1,"feedback":"Avoid look-ahead bias, selection bias and overfitting.","xp":100},options:Object.freeze(["Select only winning observations","Include costs and separate evaluation data","Change the rules after every loss and claim success"])}),
 Object.freeze({...{"id":"master-steward","title":"Master Steward","question":"What comes before risking money on a strategy?","options":["Borrow as much as possible","Follow an AI prediction without review","Understand obligations, potential loss and independent evidence"],"answer":2,"feedback":"Responsible financial stewardship prioritizes obligations and informed decisions.","xp":100},options:Object.freeze(["Borrow as much as possible","Follow an AI prediction without review","Understand obligations, potential loss and independent evidence"])})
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
