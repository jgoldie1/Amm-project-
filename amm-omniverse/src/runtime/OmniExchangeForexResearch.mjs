// Read-only research handoff. A quote is not an executable broker price.
const pairs=Object.freeze(['EURUSD','USDJPY'])
export function prepareForexResearch(symbol,quote=null){
 if(!pairs.includes(symbol))throw Error('Unsupported forex pair')
 let observation='No provider quote loaded. Do not invent a current exchange rate.'
 if(quote!==null){
  if(quote.symbol!==symbol||!Number.isFinite(quote.price)||quote.price<=0||typeof quote.asOf!=='string'||!/^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}:\d{2}$/.test(quote.asOf)||quote.source!=='Alpha Vantage'||quote.currency!==(symbol==='EURUSD'?'USD':'JPY')||quote.quoteType!=='provider exchange rate')throw Error('Invalid quote context')
  observation='Provider observation: '+symbol+' '+quote.price+' '+quote.currency+'; source Alpha Vantage; provider timestamp '+quote.asOf+' (timezone not verified). This observation may be delayed or cached and is not a broker bid/ask.'
 }
 const prompt='OmniExchange educational forex research for '+symbol+'. '+observation+' Explain how the currency pair works, relevant macroeconomic risks, spread and leverage concepts, and what additional dated sources would be needed for a hypothetical paper-trading study. Distinguish verified facts from assumptions. Do not invent data, recommend a specific live trade, execute orders, or promise returns.'
 return {symbol,prompt,quoteIncluded:quote!==null,mode:'research-only',realTrading:false,orderAuthorized:false,spendingAllowed:false}
}
