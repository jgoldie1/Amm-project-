export type Pair='EURUSD'|'GBPUSD'|'USDJPY'
export type FxInput={pair?:Pair;side?:'buy'|'sell';units?:number;entryBid?:number;entryAsk?:number;exitBid?:number;exitAsk?:number}
export type FxResult={pair:Pair;side:'buy'|'sell';units:number;quoteCurrency:string;open:number;close:number;pips:number;entrySpreadPips:number;exitSpreadPips:number;grossQuotePnl:number;entryNotionalQuote:number;fictional:true;realMoney:false;leverage:false;feesAndFinancingIncluded:false}
export function forexPractice(input?:FxInput):FxResult
