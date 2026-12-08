// Offline fictional replay. No live feed, external calls, brokerage or recommendations.
export const RESEARCH_STRATEGIES=Object.freeze(['trend','momentum','mean-reversion','cash'])
const integer=(x,a,b)=>Number.isSafeInteger(x)&&x>=a&&x<=b
export function replayResearch({bars,strategy='trend',initialCashCents=1000000,exposureBps=1000,feeBps=10,slippageBps=5,lossLimitBps=500}={}){
 if(!Array.isArray(bars)||bars.length<10||bars.length>5000||!RESEARCH_STRATEGIES.includes(strategy))throw Error('Invalid replay')
 for(const [v,a,b] of [[initialCashCents,100,100000000],[exposureBps,1,2500],[feeBps,1,100],[slippageBps,0,100],[lossLimitBps,1,2000]])if(!integer(v,a,b))throw Error('Invalid research limits')
 for(let i=0;i<bars.length;i++){const b=bars[i];if(!b||!integer(b.time,0,Number.MAX_SAFE_INTEGER)||!integer(b.bid,1,10000000)||!integer(b.ask,b.bid,10000000)||(i&&b.time<=bars[i-1].time))throw Error('Invalid chronological quote series')}
 let cash=initialCashCents,units=0,peak=cash,drawdown=0,fees=0,stopped=false,slippageCost=0
 const fills=[],equity=[]
 const mid=b=>(b.bid+b.ask)/2
 for(let i=0;i<bars.length;i++){
  const q=bars[i],marked=cash+units*q.bid;peak=Math.max(peak,marked);drawdown=Math.max(drawdown,(peak-marked)/peak);if(drawdown*10000>=lossLimitBps)stopped=true
  let signal=false
  if(i>=5&&!stopped&&i!==bars.length-1){
   const prev=mid(bars[i-1]),older=mid(bars[i-5]),mean=bars.slice(i-5,i).reduce((a,b)=>a+mid(b),0)/5
   signal=strategy==='trend'?prev>mean:strategy==='momentum'?prev>older*1.005:strategy==='mean-reversion'?prev<mean*.995:false
  }
  const buyPrice=Math.ceil(q.ask*(1+slippageBps/10000)),sellPrice=Math.max(1,Math.floor(q.bid*(1-slippageBps/10000)))
  const target=signal?Math.floor(marked*exposureBps/10000/buyPrice):0
  let delta=target-units
  if(delta>0){delta=Math.min(delta,Math.floor(cash/(buyPrice*(1+feeBps/10000))));if(delta*buyPrice+Math.ceil(delta*buyPrice*feeBps/10000)>cash)delta=Math.max(0,delta-1)}
  if(delta!==0){
   const price=delta>0?buyPrice:sellPrice,n=Math.abs(delta),fee=Math.ceil(n*price*feeBps/10000)
   if(delta<0&&cash+n*price<fee)throw Error('Invalid simulated accounting')
   cash-=delta*price+fee;units+=delta;fees+=fee;slippageCost+=n*(delta>0?price-q.ask:q.bid-price)
   fills.push({time:q.time,side:delta>0?'buy':'sell',units:n,price,feeCents:fee})
  }
  const value=cash+units*q.bid;peak=Math.max(peak,value);drawdown=Math.max(drawdown,(peak-value)/peak);if(drawdown*10000>=lossLimitBps)stopped=true;equity.push(value)
 }
 return {strategy,synthetic:true,paperOnly:true,realMoney:false,initialCashCents,endingCashCents:cash,feesCents:fees,slippageCents:slippageCost,maxDrawdownBps:Math.round(drawdown*10000),stopped,fills,equity,profitabilityVerified:false}
}
export function compareResearchStrategies(input){return RESEARCH_STRATEGIES.map(strategy=>replayResearch({...input,strategy}))}
