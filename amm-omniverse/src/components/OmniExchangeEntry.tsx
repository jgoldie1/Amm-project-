import {useState} from 'react'
import {listProductPreviews} from '../runtime/omniExchangeProductReadiness.mjs'
import AllAmericanFinancialAcademyHub from './AllAmericanFinancialAcademyHub'
import OmniExchangePaperMarket from './OmniExchangePaperMarket'
import QuantumTraderLab from './QuantumTraderLab'
const markets=[{symbol:'AAPL',name:'Apple',group:'Stocks'},{symbol:'MSFT',name:'Microsoft',group:'Stocks'},{symbol:'SPY',name:'S&P 500 ETF',group:'ETFs'},{symbol:'EURUSD',name:'EUR / USD',group:'Forex'},{symbol:'USDJPY',name:'USD / JPY',group:'Forex'}]
type Quote={symbol:string;price:number;currency:string;asOf:string;source:string;quoteType:string}
const panel={background:'#101f30',border:'1px solid #37516b',borderRadius:14,padding:16}
const control={minHeight:48,padding:'10px 16px',border:'1px solid #5888a4',borderRadius:10,background:'#174050',color:'#fff',fontWeight:700,fontSize:16,cursor:'pointer'} as const
export default function OmniExchangeEntry(){
 const [academy,setAcademy]=useState(window.location.pathname.replace(/\/$/,'')==='/financial-academy')
 const [ack,setAck]=useState(false)
 const [quotes,setQuotes]=useState<Record<string,Quote>>({})
 const [selected,setSelected]=useState('AAPL')
 const [busy,setBusy]=useState(false)
 const [status,setStatus]=useState('Select a market and request a quote. No sample prices are shown as real data.')
 const request=async(symbol?:string)=>{
  setBusy(true);setStatus(symbol?'Requesting provider quote…':'Checking API configuration…')
  try{
   const r=await fetch('/api/intelligence/market-quote'+(symbol?'?symbol='+encodeURIComponent(symbol):''),{cache:'no-store',signal:AbortSignal.timeout(12000)})
   if(!r.headers.get('content-type')?.includes('application/json'))throw Error('Market API did not return JSON. Deployment or routing needs verification.')
   const d=await r.json()
   if(!symbol){if(!r.ok||!d.configuration)throw Error('Market status unavailable.');const c=d.configuration;setStatus(d.enabled?'API configured. Select a symbol to verify the provider.':'Missing configuration: '+[!c.keyConfigured&&'API key',!c.marketDataEnabled&&'enable flag',!c.licenseVerified&&'verified data license'].filter(Boolean).join(', '));return}
   if(!r.ok)throw Error(d.error==='market_data_disabled'?'Market data disabled. Run CHECK API CONNECTION.': 'Provider quote unavailable (HTTP '+r.status+'). Check subscription, quota or connectivity.')
   const q=d.quote
   if(!q||q.symbol!==symbol||!Number.isFinite(q.price)||q.price<=0||typeof q.asOf!=='string'||typeof q.currency!=='string'||typeof q.source!=='string'||typeof q.quoteType!=='string')throw Error('Invalid provider quote.')
   setQuotes(previous=>({...previous,[symbol]:q}));setStatus('Provider quote received. See its source and timestamp.')
  }catch(e){setStatus(e instanceof Error?e.message:'Market request failed.')}finally{setBusy(false)}
 }
 if(academy)return <AllAmericanFinancialAcademyHub onClose={()=>setAcademy(false)} onOpenUniversity={()=>{window.location.href='/all-american-university'}}/>
 return <main aria-label="OmniExchange market dashboard" style={{position:'fixed',inset:0,zIndex:2147483550,overflow:'auto',background:'#08121e',color:'#f2f6fc',fontFamily:'system-ui',padding:'clamp(12px,3vw,32px)'}}>
 <div style={{maxWidth:1120,margin:'auto',display:'grid',gap:16}}>
 <header><p style={{color:'#85c9dd',margin:0,fontWeight:700}}>TRYAMM · FINANCIAL TECHNOLOGY</p><h1 style={{fontSize:'clamp(28px,5vw,44px)',margin:'6px 0'}}>OmniExchange</h1><p>Market quotes and educational paper trading. No real orders or deposits.</p></header>
 <nav aria-label="Exchange sections" style={{display:'flex',flexWrap:'wrap',gap:8}}><a href="#market-board" style={control}>WORLD & INTERNATIONAL</a><a href="#paper-market" style={control}>CHICAGO PAPER MARKET</a><button style={control} onClick={()=>setAcademy(true)}>FINANCIAL ACADEMY</button><a href="/legacy" style={control}>TRYAMM</a></nav>
 <section aria-label="Learn to use OmniExchange" style={panel}><h2>Start here · Learn OmniExchange</h2><ol><li>Check the market API configuration and request a quote. Check source and timestamp; cached quotes are not a live feed.</li><li>Open the Chicago Paper Market and acknowledge the education-only notice.</li><li>Practice a virtual buy or sell. Review holdings and order journal.</li><li>Run the Quantum Trading Laboratory using fictional scenarios and compare it with cash and fixed exposure.</li><li>Open the Kevon Quantum Forex Academy to learn spreads, pips and currency units.</li><li>Download a fictional strategy report and review costs and losses before testing a different scenario.</li></ol><p>All practice tools are free previews. No subscription, brokerage, deposit, returns or live trading is activated.</p><a href="#paper-market" style={{...control,display:'inline-block'}}>START PRACTICE</a></section>
 <section aria-label="OmniExchange product previews" style={panel}><h2>Explore our planned products</h2><p>Proposed prices for future release. Nothing can be purchased here yet.</p><div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(210px,1fr))',gap:12}}>{listProductPreviews().map(o=><article key={o.id} style={panel}><h3>{o.name}</h3><p>{o.scope}</p><p>{o.priceCents===null?'Not available for purchase':(' aria-label="Market quotes" style={panel}><h2>World & International Exchange</h2><p>Actual provider data when available. Stock quotes may be delayed or end-of-day. No automatic polling.</p>
 <div style={{display:'flex',flexWrap:'wrap',gap:8}}><button style={control} disabled={busy} onClick={()=>void request()}>CHECK API CONNECTION</button><button style={control} disabled={busy} onClick={()=>void request(selected)}>{busy?'REQUESTING…':'GET '+selected+' QUOTE'}</button></div>
 <p role="status" aria-live="polite">{status}</p>
 <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(185px,1fr))',gap:12}}>{markets.map(m=><button key={m.symbol} disabled={busy} aria-pressed={selected===m.symbol} onClick={()=>setSelected(m.symbol)} style={{...panel,textAlign:'left',color:'#fff',cursor:'pointer',minHeight:130,borderColor:selected===m.symbol?'#6dd8df':'#37516b'}}><span style={{color:'#a5c9dd'}}>{m.group}</span><h3 style={{margin:'8px 0'}}>{m.symbol} · {m.name}</h3><strong style={{fontSize:22}}>{quotes[m.symbol]?quotes[m.symbol].price.toLocaleString(undefined,{maximumFractionDigits:6})+' '+quotes[m.symbol].currency:'—'}</strong><p style={{fontSize:12}}>{quotes[m.symbol]?quotes[m.symbol].asOf+' · '+quotes[m.symbol].source+' · '+quotes[m.symbol].quoteType:'No provider quote loaded'}</p></button>)}</div></section>
 <section id="paper-market" style={panel}><h2>Chicago Exchange · Paper trading</h2><p>Practice using fictional businesses and virtual cash. Provider market quotes above are not used to execute these orders.</p><label style={{display:'flex',gap:12,alignItems:'center',padding:12}}><input type="checkbox" checked={ack} onChange={e=>setAck(e.target.checked)} style={{width:24,height:24}}/>I understand this is education only and no real trades or returns are promised.</label>{ack&&<><OmniExchangePaperMarket/><QuantumTraderLab/></>}</section>
 </div></main>
}
+(o.priceCents/100).toFixed(2)+(o.interval==='month'?'/month':' once')+' · proposed')}</p><p>Preview only · checkout disabled</p>{o.id==='forex-academy'||o.id==='trader-lab'?<a style={{...control,display:'inline-block'}} href="#paper-market">Try free practice</a>:null}</article>)}</div></section>
 <section id="market-board" aria-label="Market quotes" style={panel}><h2>World & International Exchange</h2><p>Actual provider data when available. Stock quotes may be delayed or end-of-day. No automatic polling.</p>
 <div style={{display:'flex',flexWrap:'wrap',gap:8}}><button style={control} disabled={busy} onClick={()=>void request()}>CHECK API CONNECTION</button><button style={control} disabled={busy} onClick={()=>void request(selected)}>{busy?'REQUESTING…':'GET '+selected+' QUOTE'}</button></div>
 <p role="status" aria-live="polite">{status}</p>
 <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(185px,1fr))',gap:12}}>{markets.map(m=><button key={m.symbol} disabled={busy} aria-pressed={selected===m.symbol} onClick={()=>setSelected(m.symbol)} style={{...panel,textAlign:'left',color:'#fff',cursor:'pointer',minHeight:130,borderColor:selected===m.symbol?'#6dd8df':'#37516b'}}><span style={{color:'#a5c9dd'}}>{m.group}</span><h3 style={{margin:'8px 0'}}>{m.symbol} · {m.name}</h3><strong style={{fontSize:22}}>{quotes[m.symbol]?quotes[m.symbol].price.toLocaleString(undefined,{maximumFractionDigits:6})+' '+quotes[m.symbol].currency:'—'}</strong><p style={{fontSize:12}}>{quotes[m.symbol]?quotes[m.symbol].asOf+' · '+quotes[m.symbol].source+' · '+quotes[m.symbol].quoteType:'No provider quote loaded'}</p></button>)}</div></section>
 <section id="paper-market" style={panel}><h2>Chicago Exchange · Paper trading</h2><p>Practice using fictional businesses and virtual cash. Provider market quotes above are not used to execute these orders.</p><label style={{display:'flex',gap:12,alignItems:'center',padding:12}}><input type="checkbox" checked={ack} onChange={e=>setAck(e.target.checked)} style={{width:24,height:24}}/>I understand this is education only and no real trades or returns are promised.</label>{ack&&<><OmniExchangePaperMarket/><QuantumTraderLab/></>}</section>
 </div></main>
}
