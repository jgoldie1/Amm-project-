// Fictional FX learning only; no live feed, leverage, broker or settlement.
export function forexPractice({pair='EURUSD',side='buy',units=1000,entryBid=1.0998,entryAsk=1.1002,exitBid=1.1048,exitAsk=1.1052}={}){
 if(!['EURUSD','GBPUSD','USDJPY'].includes(pair)||!['buy','sell'].includes(side)||!Number.isSafeInteger(units)||units<1||units>10000)throw Error('Invalid fictional position')
 const prices=[entryBid,entryAsk,exitBid,exitAsk]
 if(prices.some(x=>typeof x!=='number'||!Number.isFinite(x)||x<=0||x>10000)||entryBid>entryAsk||exitBid>exitAsk)throw Error('Invalid bid/ask')
 const pip=pair==='USDJPY'?.01:.0001,quoteCurrency=pair.slice(3)
 const open=side==='buy'?entryAsk:entryBid,close=side==='buy'?exitBid:exitAsk
 const move=(close-open)*(side==='buy'?1:-1)
 const round=(x,d)=>Number(x.toFixed(d))
 return {pair,side,units,quoteCurrency,open,close,pips:round(move/pip,2),entrySpreadPips:round((entryAsk-entryBid)/pip,2),exitSpreadPips:round((exitAsk-exitBid)/pip,2),grossQuotePnl:round(move*units,2),entryNotionalQuote:round(open*units,2),fictional:true,realMoney:false,leverage:false,feesAndFinancingIncluded:false}
}
