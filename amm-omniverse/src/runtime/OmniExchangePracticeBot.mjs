// Deterministic educational replay. Synthetic prices are USD cents per fictional exposure unit.
// No live prices, order adapter, timers, network, leverage, short selling or brokerage credentials.
export const BOT_FIXTURES=Object.freeze({
 stock:Object.freeze([1000,1000,980,990,1010,1030,1050,1040,1020,990,970,980,1010,1030,1020,1010]),
 forex:Object.freeze([110,110,109,110,111,112,114,113,112,110,108,109,111,112,111,110])
})
export function replayPracticeBot({prices,startingCashMinor=1000000,allocationBps=1000,drawdownLimitBps=500,feeBps=10,fastWindow=2,slowWindow=5}={}){
 if(!Array.isArray(prices)||prices.length<6||prices.length>2000||!Array.from(prices).every(p=>Number.isSafeInteger(p)&&p>=1&&p<=10000000))throw Error('Invalid synthetic price series')
 if(!Number.isSafeInteger(startingCashMinor)||startingCashMinor<100||startingCashMinor>1000000000||!Number.isSafeInteger(allocationBps)||allocationBps<1||allocationBps>2000||!Number.isSafeInteger(drawdownLimitBps)||drawdownLimitBps<100||drawdownLimitBps>2000||!Number.isSafeInteger(feeBps)||feeBps<0||feeBps>100)throw Error('Invalid practice bot limits')
 if(!Number.isSafeInteger(fastWindow)||!Number.isSafeInteger(slowWindow)||fastWindow<2||slowWindow<=fastWindow||slowWindow>Math.min(30,prices.length-1))throw Error('Invalid moving average windows')
 let cash=startingCashMinor,units=0,peak=startingCashMinor,halted=false,pending='hold',fees=0,maxDrawdownBps=0
 const orders=[],equityCurve=[]
 const budget=Math.floor(startingCashMinor*allocationBps/10000)
 const fee=amount=>Number((BigInt(amount)*BigInt(feeBps)+9999n)/10000n)
 for(let i=0;i<prices.length;i++){
  const price=prices[i]
  // Decisions based on observations through i-1 may fill only at i.
  if(pending==='sell'&&units>0){
   const amount=units*price,cost=fee(amount)
   cash+=amount-cost;fees+=cost;if(!Number.isSafeInteger(cash)||!Number.isSafeInteger(fees))throw Error('Practice replay exceeds accounting range');orders.push({decisionIndex:i-1,fillIndex:i,side:'sell',units,price,feeMinor:cost});units=0
  }else if(pending==='buy'&&!halted&&units===0){
   const available=Math.min(budget,cash)
   let count=Math.floor(available*10000/(price*(10000+feeBps)))
   while(count>0&&count*price+fee(count*price)>available)count--
   if(count>0){const amount=count*price,cost=fee(amount);cash-=amount+cost;fees+=cost;units=count;orders.push({decisionIndex:i-1,fillIndex:i,side:'buy',units,price,feeMinor:cost})}
  }
  const equity=cash+units*price
  if(!Number.isSafeInteger(equity))throw Error('Practice replay exceeds accounting range')
  peak=Math.max(peak,equity)
  const drawdown=Number((BigInt(peak-equity)*10000n+BigInt(peak)-1n)/BigInt(peak))
  maxDrawdownBps=Math.max(maxDrawdownBps,drawdown)
  if(drawdown>=drawdownLimitBps)halted=true
  equityCurve.push({index:i,equityMinor:equity})
  pending='hold'
  if(halted){if(units>0)pending='sell';continue}
  if(i>=slowWindow-1){
   const fast=prices.slice(i-fastWindow+1,i+1).reduce((a,b)=>a+b,0),slow=prices.slice(i-slowWindow+1,i+1).reduce((a,b)=>a+b,0)
   if(fast*slowWindow>slow*fastWindow&&units===0)pending='buy'
   else if(fast*slowWindow<slow*fastWindow&&units>0)pending='sell'
  }
 }
 const endingEquityMinor=equityCurve.at(-1).equityMinor
 return {startingCashMinor,endingEquityMinor,netChangeMinor:endingEquityMinor-startingCashMinor,cashMinor:cash,openUnits:units,feesMinor:fees,maxDrawdownBps,halted,orders,equityCurve,mode:'synthetic-paper-replay',realTrading:false,orderAuthorized:false,brokerConnected:false}
}
