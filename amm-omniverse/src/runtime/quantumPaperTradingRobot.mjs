// Educational fictional market only. No broker, network, real funds or live orders.
import {INSTRUMENTS} from './omniExchangePaper.mjs'
const validPrice=p=>Number.isSafeInteger(p)&&p>=1&&p<=10000000
function validate(bars){if(!Array.isArray(bars)||bars.length<4||bars.length>5000||bars.some(p=>!validPrice(p)))throw Error('Invalid fictional price series')}
function state(bars,i){return bars[i]>bars[i-2]?'up':bars[i]<bars[i-2]?'down':'flat'}
// One-step offline reward estimate; not full sequential Q-learning.
export function learnPaperSignals(training){
 validate(training)
 const stats={up:{n:0,sum:0},down:{n:0,sum:0},flat:{n:0,sum:0}}
 for(let i=2;i<training.length-1;i++){
  const s=stats[state(training,i)];s.n++;s.sum+=(training[i+1]-training[i])/training[i]
 }
 return Object.fromEntries(Object.entries(stats).map(([k,v])=>[k,{samples:v.n,meanReturn:v.n?v.sum/v.n:null}]))
}
export function runPaperRobot({instrumentId,prices,training,initialCashCents=1000000,maxExposureBps=1000,feeBps=10,maxDrawdownBps=500}={}){
 if(!INSTRUMENTS.some(x=>x.id===instrumentId))throw Error('Fictional instrument required')
 validate(prices);validate(training)
 if(training===prices||JSON.stringify(training)===JSON.stringify(prices))throw Error('Separate training and evaluation required')
 for(const [v,min,max] of [[initialCashCents,100,100000000],[maxExposureBps,1,2500],[feeBps,1,100],[maxDrawdownBps,1,2000]])if(!Number.isSafeInteger(v)||v<min||v>max)throw Error('Invalid risk limit')
 const learned=learnPaperSignals(training)
 let cash=initialCashCents,units=0,peak=cash,stopped=false,fees=0,maxDrawdown=0
 const trades=[],equity=[]
 for(let i=0;i<prices.length;i++){
  const price=prices[i],value=cash+units*price
  peak=Math.max(peak,value);maxDrawdown=Math.max(maxDrawdown,(peak-value)/peak)
  if(maxDrawdown*10000>=maxDrawdownBps)stopped=true
  // A signal is computed only from the previous completed bar, filled at current fictional price.
  const s=i>=3?learned[state(prices,i-1)]:null
  const target=stopped||i===prices.length-1||!s||s.samples<5||s.meanReturn<=2*feeBps/10000?0:Math.floor(value*maxExposureBps/10000/price)
  const delta=target-units
  if(delta!==0){
   let amount=Math.abs(delta)
   if(delta>0)amount=Math.min(amount,Math.floor(cash/(price*(1+feeBps/10000))))
   let notional=amount*price,fee=Math.ceil(notional*feeBps/10000)
   if(delta>0&&notional+fee>cash){amount=Math.max(0,amount-1);notional=amount*price;fee=Math.ceil(notional*feeBps/10000)}
   if(amount){cash+=delta>0?-notional-fee:notional-fee;units+=delta>0?amount:-amount;fees+=fee;trades.push({bar:i,side:delta>0?'buy':'sell',units:amount,price,feeCents:fee})}
  }
  const marked=cash+units*price;peak=Math.max(peak,marked);maxDrawdown=Math.max(maxDrawdown,(peak-marked)/peak);if(maxDrawdown*10000>=maxDrawdownBps)stopped=true
  equity.push(marked)
 }
 return {paperOnly:true,realMoney:false,externalCalls:0,instrumentId,initialCashCents,endingCashCents:cash,feesCents:fees,trades,equity,maxDrawdownBps:Math.round(maxDrawdown*10000),stopped,trainingSignals:learned,certifiedProfitability:false}
}
