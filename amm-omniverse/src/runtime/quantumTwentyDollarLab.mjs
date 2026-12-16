import {forexPractice} from './quantumForexPractice.mjs';
// Fictional EUR/USD cash-only round trips; no broker or market feed.
export function runTwentyDollarLab({quotes,initialCents=2000,feeCents=1}={}){
 if(!Number.isSafeInteger(initialCents)||initialCents<1||initialCents>1000000||!Number.isSafeInteger(feeCents)||feeCents<0||feeCents>100||!Array.isArray(quotes)||quotes.length<2||quotes.length>5000)throw Error('Invalid lab input');
 for(const q of quotes)if(!q||![q.bid,q.ask].every(x=>Number.isFinite(x)&&x>=0.5&&x<=3)||q.bid>q.ask)throw Error('Invalid fictional quote');
 let cash=initialCents,peak=cash,stopped=false;const trades=[];
 for(let i=3;i<quotes.length-1&&!stopped;i++){
 const a=quotes[i],b=quotes[i+1];
 if(quotes[i-1].bid<=quotes[i-3].bid)continue;
 const units=Math.min(10000,Math.floor(Math.max(0,cash-2*feeCents)/100/a.ask/10));
 if(!units)continue;
 const r=forexPractice({pair:'EURUSD',units,entryBid:a.bid,entryAsk:a.ask,exitBid:b.bid,exitAsk:b.ask});
 const pnl=Math.round(r.grossQuotePnl*100)-2*feeCents;
 cash+=pnl;peak=Math.max(peak,cash);stopped=(peak-cash)*100>=peak*5;
 trades.push({entry:i,exit:i+1,units,pnlCents:pnl,cashCents:cash});i++;
 }
 return {initialCents,endingCents:cash,trades,stopped,paperOnly:true,realMoney:false,profitabilityVerified:false};
}
