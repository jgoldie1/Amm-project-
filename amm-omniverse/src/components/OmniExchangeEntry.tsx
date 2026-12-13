import QuantumFinancialLiteracy from './QuantumFinancialLiteracy'
import HoloWallStreetDistrict from './HoloWallStreetDistrict'
import OmniExchangeBotFactory from './OmniExchangeBotFactory'
import OmniExchangeHoloAcademy from './OmniExchangeHoloAcademy'
import {prepareForexResearch} from '../runtime/OmniExchangeForexResearch.mjs'
import {useState} from 'react'
import AllAmericanFinancialAcademyHub from './AllAmericanFinancialAcademyHub'
import OmniExchangePaperMarket from './OmniExchangePaperMarket'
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
 const [research,setResearch]=useState<ReturnType<typeof prepareForexResearch>|null>(null)
 const [researchStatus,setResearchStatus]=useState('')
 const forexSelected=selected==='EURUSD'||selected==='USDJPY'
 function draftResearch(){try{setResearch(prepareForexResearch(selected,quotes[selected]||null));setResearchStatus('Research prompt prepared locally. No AI request or trade sent.')}catch{setResearch(null);setResearchStatus('Provider timestamp or quote could not be validated for this research draft.')}}
 async function copyResearch(){if(!research)return;try{await navigator.clipboard.writeText(research.prompt);setResearchStatus('Copied. Paste into your ChatGPT or HoloGPT conversation.')}catch{setResearchStatus('Select and copy the prompt manually.')}}
 const [status,setStatus]=useState('Select a market and request a quote. No sample prices are shown as real data.')
 const request=async(symbol?:string)=>{
  setResearch(null);setResearchStatus('');setBusy(true);setStatus(symbol?'Requesting provider quote…':'Checking API configuration…')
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
 <nav aria-label="Exchange sections" style={{display:'flex',flexWrap:'wrap',gap:8}}><a href="#market-board" style={control}>WORLD & INTERNATIONAL</a><a href="#holo-wall-street" style={control}>HOLO WALL STREET</a><a href="#financial-literacy" style={control}>FINANCIAL LITERACY</a><a href="#holo-academy" style={control}>HOLO ACADEMY</a><a href="#bot-factory" style={control}>BOT FACTORY</a><a href="#paper-market" style={control}>CHICAGO PAPER MARKET</a><button style={control} onClick={()=>setAcademy(true)}>FINANCIAL ACADEMY</button><a href="/legacy" style={control}>TRYAMM</a></nav>
 <section id="market-board" aria-label="Market quotes" style={panel}><h2>World & International Exchange</h2><p>Actual provider data when available. Stock quotes may be delayed or end-of-day. No automatic polling.</p>
 <div style={{display:'flex',flexWrap:'wrap',gap:8}}><button style={control} disabled={busy} onClick={()=>void request()}>CHECK API CONNECTION</button><button style={control} disabled={busy} onClick={()=>void request(selected)}>{busy?'REQUESTING…':'GET '+selected+' QUOTE'}</button></div>
 <p role="status" aria-live="polite">{status}</p>
 <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(185px,1fr))',gap:12}}>{markets.map(m=><button key={m.symbol} disabled={busy} aria-pressed={selected===m.symbol} onClick={()=>{setSelected(m.symbol);setResearch(null);setResearchStatus('')}} style={{...panel,textAlign:'left',color:'#fff',cursor:'pointer',minHeight:130,borderColor:selected===m.symbol?'#6dd8df':'#37516b'}}><span style={{color:'#a5c9dd'}}>{m.group}</span><h3 style={{margin:'8px 0'}}>{m.symbol} · {m.name}</h3><strong style={{fontSize:22}}>{quotes[m.symbol]?quotes[m.symbol].price.toLocaleString(undefined,{maximumFractionDigits:6})+' '+quotes[m.symbol].currency:'—'}</strong><p style={{fontSize:12}}>{quotes[m.symbol]?quotes[m.symbol].asOf+' · '+quotes[m.symbol].source+' · '+quotes[m.symbol].quoteType:'No provider quote loaded'}</p></button>)}</div></section>
 <section aria-label="Forex AI research handoff" style={panel}><h2>OmniExchange · AI Forex Research</h2><p>Select EURUSD or USDJPY above. Prepare a research prompt containing the available provider observation and its timestamp. It is not a live trading signal or broker price.</p><button type="button" style={control} disabled={!forexSelected||busy} onClick={draftResearch}>PREPARE FOREX RESEARCH</button><p role="status">{researchStatus}</p>{research&&<><label>Research prompt<textarea readOnly rows={7} value={research.prompt} style={{display:'block',width:'100%',boxSizing:'border-box',fontSize:16}}/></label><div style={{display:'flex',gap:8,flexWrap:'wrap'}}><button type="button" style={control} onClick={()=>void copyResearch()}>COPY RESEARCH</button><a style={control} href="https://chatgpt.com/" target="_blank" rel="noopener noreferrer">OPEN CHATGPT</a><a style={control} href="/hologpt" target="_blank" rel="noopener noreferrer">OPEN HOLOGPT</a></div><p>Paste the prompt and review before sending. No credentials, orders or deposits are included.</p></>}</section>
 <HoloWallStreetDistrict/>
 <QuantumFinancialLiteracy/>
 <OmniExchangeHoloAcademy/>
 <OmniExchangeBotFactory/>
 <section id="paper-market" style={panel}><h2>Chicago Exchange · Paper trading</h2><p>Practice using fictional businesses and virtual cash. Provider market quotes above are not used to execute these orders.</p><label style={{display:'flex',gap:12,alignItems:'center',padding:12}}><input type="checkbox" checked={ack} onChange={e=>setAck(e.target.checked)} style={{width:24,height:24}}/>I understand this is education only and no real trades or returns are promised.</label>{ack&&<OmniExchangePaperMarket/>}</section>
 </div></main>
}
