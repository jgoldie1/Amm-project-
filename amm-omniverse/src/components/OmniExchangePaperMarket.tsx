import OmniExchangePracticeBotPanel from './OmniExchangePracticeBotPanel'
import {useState} from 'react'
import {INSTRUMENTS,newPortfolio,trade,portfolioValue,fxScenario,dripScenario} from '../runtime/omniExchangePaper.mjs'
const money=(n:number)=>(n/100).toFixed(2)
const button={minHeight:44,padding:10,borderRadius:8,border:'1px solid #56a5b3',background:'#153a42',color:'#fff'} as const
export default function OmniExchangePaperMarket(){
 const [portfolio,setPortfolio]=useState(newPortfolio)
 const [id,setId]=useState('DEMO-A')
 const [units,setUnits]=useState('1')
 const [message,setMessage]=useState('')
 const [rate,setRate]=useState('0.9')
 const [amount,setAmount]=useState('100')
 const [fee,setFee]=useState('2')
 const [dividend,setDividend]=useState('0.25')
 const [dripUnits,setDripUnits]=useState('100')
 const [quote,setQuote]=useState('')
 const [drip,setDrip]=useState('')
 const [review,setReview]=useState('')
 const [marketSymbol,setMarketSymbol]=useState('AAPL')
 const [marketQuote,setMarketQuote]=useState<{symbol:string;price:number;asOf:string;source:string;currency:string;quoteType:string}|null>(null)
 const [marketStatus,setMarketStatus]=useState('')
 const [marketBusy,setMarketBusy]=useState(false)
 const checkConnection=async()=>{setMarketBusy(true);setMarketStatus('Checking configuration…');try{const r=await fetch('/api/intelligence/market-quote',{cache:'no-store'});if(!r.ok||!r.headers.get('content-type')?.includes('application/json'))throw Error('endpoint unavailable');const d=await r.json();const c=d.configuration;if(!c)throw Error('status unavailable');setMarketStatus(d.enabled?'Configured — select a symbol to verify provider connectivity.':('Missing: '+[!c.keyConfigured&&'API key',!c.marketDataEnabled&&'market data enable flag',!c.licenseVerified&&'license verification'].filter(Boolean).join(', ')))}catch{setMarketStatus('Market API endpoint unavailable. Check production deployment.')}finally{setMarketBusy(false)}}
 const loadMarket=async()=>{setMarketBusy(true);setMarketQuote(null);setMarketStatus('Requesting market data…');try{
 const r=await fetch('/api/intelligence/market-quote?symbol='+encodeURIComponent(marketSymbol),{cache:'no-store'})
 const d=await r.json()
 if(!r.ok||!d.quote||d.quote.symbol!==marketSymbol||!Number.isFinite(d.quote.price)||d.quote.price<=0){setMarketStatus(d.error==='market_data_disabled'?'Market data is not enabled. Provider permissions and configuration must be verified.':'Market data unavailable. Check provider limits or try again later.');return}
 setMarketQuote(d.quote);setMarketStatus('Provider quote received.')
 }catch{setMarketStatus('Market data unavailable.')}finally{setMarketBusy(false)}}

 const order=(side:'buy'|'sell')=>{try{const next=trade(portfolio,id,side,Number(units));setPortfolio(next);setMessage('Fictional order recorded. No real trade occurred.');setReview('')}catch(e){setMessage(e instanceof Error?e.message:'Invalid simulated order')}}
 return <section aria-label="OmniExchange paper market" style={{display:'grid',gap:12,border:'1px solid #47717a',borderRadius:14,padding:16}}>
 <h2>OmniExchange — practice market</h2>
 <p>Fictional instruments, fixed example prices and non-redeemable practice cash. No real orders, deposits, withdrawals, AI investment advice or brokerage connection. Read-only provider data is separate from this session-only practice portfolio.</p>
 <p>Virtual cash: ${money(portfolio.cash)} · Portfolio value: ${money(portfolioValue(portfolio))}</p>
 <label>Practice instrument <select style={button} value={id} onChange={e=>{setId(e.target.value);setReview('')}}>{INSTRUMENTS.map(x=><option key={x.id} value={x.id}>{x.name} — ${money(x.price)}</option>)}</select></label>
 <label>Whole virtual units <input style={{...button,maxWidth:100}} type="number" min="1" max="10000" step="1" value={units} onChange={e=>{setUnits(e.target.value);setReview('')}}/></label>
 <div style={{display:'flex',gap:8,flexWrap:'wrap'}}><button style={button} onClick={()=>order('buy')}>PAPER BUY</button><button style={button} onClick={()=>order('sell')}>PAPER SELL</button><button style={button} onClick={()=>{setPortfolio(newPortfolio());setMessage('Practice portfolio reset.');setReview('')}}>RESET PRACTICE</button></div>
 <div role="status">{message}</div>
 <details><summary style={{minHeight:48,cursor:'pointer'}}>Open Quantum Trading Bot practice lab</summary><OmniExchangePracticeBotPanel/></details>
 <h3>Practice holdings</h3>{INSTRUMENTS.map(x=><div key={x.id}>{x.name}: {portfolio.positions[x.id]||0} units</div>)}
 <h3>Order journal</h3><div style={{maxHeight:180,overflowY:'auto'}}>{portfolio.trades.length===0?'No practice orders yet.':portfolio.trades.slice().reverse().map((x,i)=><div key={i}>{x.side.toUpperCase()} {x.units} × {x.id} at ${money(x.price)} · ${money(x.total)}</div>)}</div>
 <h3>World and International Exchange — market data</h3>
 <button style={button} disabled={marketBusy} onClick={()=>void checkConnection()}>CHECK API CONNECTION</button>
 <p>Read-only provider quotes, not live order execution. Delayed data may apply. The fictional portfolio above remains separate.</p>
 <label>Market symbol <select style={button} value={marketSymbol} disabled={marketBusy} onChange={e=>{setMarketSymbol(e.target.value);setMarketQuote(null);setMarketStatus('')}}>{['AAPL','MSFT','SPY','EURUSD','USDJPY'].map(x=><option key={x}>{x}</option>)}</select></label>
 <button style={button} disabled={marketBusy} onClick={()=>void loadMarket()}>{marketBusy?'LOADING QUOTE':'GET MARKET QUOTE'}</button>
 <div role="status">{marketStatus}</div>
 {marketQuote&&<div><strong>{marketQuote.symbol}: {marketQuote.price.toLocaleString(undefined,{maximumFractionDigits:6})} {marketQuote.currency}</strong><p>As of {marketQuote.asOf} · {marketQuote.source} · {marketQuote.quoteType}</p></div>}
 <h3>Kevon Forex learning scenario</h3><p>Enter hypothetical values, not a live exchange-rate quote.</p>
 <label>Example amount <input type="number" style={button} value={amount} onChange={e=>{setAmount(e.target.value);setQuote('')}}/></label>
 <label>Example rate <input type="number" style={button} value={rate} onChange={e=>{setRate(e.target.value);setQuote('')}}/></label>
 <label>Example fee <input type="number" style={button} value={fee} onChange={e=>{setFee(e.target.value);setQuote('')}}/></label>
 <button style={button} onClick={()=>{try{setQuote('Example received units: '+fxScenario(Number(amount),Number(rate),Number(fee)).toFixed(2))}catch{setQuote('Invalid example inputs.')}}}>CALCULATE FX EXAMPLE</button><div role="status">{quote}</div>
 <h3>Jacobie DRIP learning scenario</h3><label>Example held units <input style={button} type="number" value={dripUnits} onChange={e=>{setDripUnits(e.target.value);setDrip('')}}/></label>
 <label>Fictional dividend per unit <input style={button} type="number" value={dividend} onChange={e=>{setDividend(e.target.value);setDrip('')}}/></label>
 <button style={button} onClick={()=>{try{const x=dripScenario(Number(dripUnits),10,Number(dividend));setDrip('Example distribution: $'+x.distribution.toFixed(2)+'; additional virtual units at $10: '+x.additionalUnits.toFixed(4))}catch{setDrip('Invalid example inputs.')}}}>CALCULATE DRIP EXAMPLE</button><div role="status">{drip}</div>
 <button style={button} onClick={()=>setReview('Practice accounting check: '+(portfolioValue(portfolio)===newPortfolio().cash?'PASS — fixed-price portfolio value conserved.':'FAIL — review order journal.'))}>RUN PORTFOLIO CHECK</button><div role="status">{review}</div>
 </section>
}
