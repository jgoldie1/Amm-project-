// Read-only market data. No order, custody or payment operations.
export const markets=Object.freeze({AAPL:{kind:'stock'},MSFT:{kind:'stock'},SPY:{kind:'stock'},EURUSD:{kind:'fx',from:'EUR',to:'USD'},USDJPY:{kind:'fx',from:'USD',to:'JPY'}})
export function marketReady(env=process.env){return env.OMNIEXCHANGE_MARKET_DATA_ENABLED==='true'&&env.OMNIEXCHANGE_DATA_LICENSE_VERIFIED==='true'&&Boolean(env.ALPHA_VANTAGE_API_KEY)}
export async function fetchQuote(symbol,{env=process.env,fetcher=fetch}={}){
 if(!Object.hasOwn(markets,symbol))throw Error('unsupported_symbol')
 if(!marketReady(env))throw Error('market_data_disabled')
 const m=markets[symbol],url=new URL('https://www.alphavantage.co/query')
 url.searchParams.set('apikey',env.ALPHA_VANTAGE_API_KEY)
 if(m.kind==='stock'){url.searchParams.set('function','GLOBAL_QUOTE');url.searchParams.set('symbol',symbol)}
 else{url.searchParams.set('function','CURRENCY_EXCHANGE_RATE');url.searchParams.set('from_currency',m.from);url.searchParams.set('to_currency',m.to)}
 const response=await fetcher(url,{signal:AbortSignal.timeout(8000),redirect:'error'})
 if(!response.ok)throw Error('provider_unavailable')
 const raw=await response.json()
 if(raw.Note||raw.Information||raw['Error Message'])throw Error('provider_unavailable')
 const q=m.kind==='stock'?raw['Global Quote']:raw['Realtime Currency Exchange Rate']
 const price=Number(m.kind==='stock'?q?.['05. price']:q?.['5. Exchange Rate'])
 const asOf=m.kind==='stock'?q?.['07. latest trading day']:q?.['6. Last Refreshed']
 if(!Number.isFinite(price)||price<=0||typeof asOf!=='string'||!asOf.trim())throw Error('invalid_provider_quote')
 if(m.kind==='stock'&&q['01. symbol']!==symbol)throw Error('invalid_provider_quote')
 if(m.kind==='fx'&&(q['1. From_Currency Code']!==m.from||q['3. To_Currency Code']!==m.to))throw Error('invalid_provider_quote')
 return {symbol,price,asOf,source:'Alpha Vantage',currency:m.kind==='stock'?'USD':m.to,quoteType:m.kind==='stock'?'end-of-day or delayed; entitlement dependent':'provider exchange rate',realTrading:false}
}
