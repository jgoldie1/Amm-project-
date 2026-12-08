// Reproducible fictional scenarios only, not historical market data.
import {runPaperRobot} from './quantumPaperTradingRobot.mjs'
export const SCENARIOS=Object.freeze(['rising','falling','volatile','gap-loss'])
export function comparePaperScenario({scenario='rising',maxExposureBps=1000,maxDrawdownBps=500,feeBps=10}={}){
 if(!SCENARIOS.includes(scenario))throw Error('Unknown fictional scenario')
 const training=Array.from({length:40},(_,i)=>1000+i*20)
 const prices=Array.from({length:60},(_,i)=>{
  if(scenario==='rising')return 2000+i*15
  if(scenario==='falling')return 3000-i*25
  if(scenario==='gap-loss')return i<30?2000+i*15:700+(i-30)*5
  return 2200+((i%10)<5?(i%10)*45:(10-i%10)*45)+(i%3)*10
 })
 const robot=runPaperRobot({instrumentId:'DEMO-A',training,prices,maxExposureBps,maxDrawdownBps,feeBps})
 // Fixed initial exposure benchmark, identical fee and time window, liquidated at end.
 const start=robot.initialCashCents,units=Math.floor(start*maxExposureBps/10000/prices[0])
 const buy=units*prices[0],sell=units*prices.at(-1),fees=Math.ceil(buy*feeBps/10000)+Math.ceil(sell*feeBps/10000)
 const baselineEnd=start-buy+sell-fees
 return {scenario,synthetic:true,paperOnly:true,realMoney:false,settings:{maxExposureBps,maxDrawdownBps,feeBps},robot,benchmark:{name:'Fixed initial exposure, hold then liquidate',endingCashCents:baselineEnd,feesCents:fees},cashBaselineCents:start,warning:'Illustrative fictional prices, not evidence of real trading performance.'}
}
