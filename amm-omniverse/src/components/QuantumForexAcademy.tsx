import {useState} from 'react'
import {forexPractice,type Pair} from '../runtime/quantumForexPractice.mjs'
const btn={minHeight:48,padding:12,borderRadius:10,border:'1px solid #71b5c7',background:'#173a49',color:'white',fontSize:16} as const
const examples:Record<Pair,number[]>={EURUSD:[1.0998,1.1002,1.1048,1.1052],GBPUSD:[1.2498,1.2502,1.2448,1.2452],USDJPY:[150,150.02,150.1,150.12]}
export default function QuantumForexAcademy(){
 const [pair,setPair]=useState<Pair>('EURUSD'),[side,setSide]=useState<'buy'|'sell'>('buy'),[units,setUnits]=useState('1000'),[result,setResult]=useState<ReturnType<typeof forexPractice>|null>(null),[status,setStatus]=useState('')
 const clear=()=>{setResult(null);setStatus('')}
 const prices=examples[pair]
 const run=()=>{try{setResult(forexPractice({pair,side,units:Number(units),entryBid:prices[0],entryAsk:prices[1],exitBid:prices[2],exitAsk:prices[3]}));setStatus('Fictional FX calculation complete. No trade placed.')}catch{setResult(null);setStatus('Enter 1–10,000 whole fictional units.')}}
 return <section aria-label="Kevon Quantum Forex Academy" style={{display:'grid',gap:12,border:'1px solid #71b5c7',borderRadius:14,padding:16}}>
 <h2>Kevon Quantum Forex Academy</h2><p>Learn base and quote currencies, bid/ask spreads, pips and hypothetical long or short price movements. No live quotes, margin, leverage, financing or order execution.</p>
 <label>Example currency pair <select aria-label="Example currency pair" style={btn} value={pair} onChange={e=>{setPair(e.target.value as Pair);clear()}}>{Object.keys(examples).map(p=><option key={p}>{p}</option>)}</select></label>
 <p>Base currency: {pair.slice(0,3)} · Quote currency: {pair.slice(3)}</p><p>Fictional entry bid / ask: {prices[0]} / {prices[1]} · Exit bid / ask: {prices[2]} / {prices[3]}</p>
 <label>Example direction <select aria-label="Example direction" style={btn} value={side} onChange={e=>{setSide(e.target.value as 'buy'|'sell');clear()}}><option value="buy">Long price example</option><option value="sell">Short price example (arithmetic only)</option></select></label>
 <label>Fictional base units <input aria-label="Fictional base units" style={{...btn,maxWidth:160}} type="number" min="1" max="10000" step="1" value={units} onChange={e=>{setUnits(e.target.value);clear()}}/></label>
 <button style={btn} onClick={run}>CALCULATE FOREX LESSON</button><p role="status">{status}</p>
 {result&&<div aria-label="Forex example results"><p>Entry spread: {result.entrySpreadPips} pips · Exit spread: {result.exitSpreadPips} pips</p><p>Price movement after spread: {result.pips} pips</p><p>Hypothetical gross result: <strong>{result.grossQuotePnl.toFixed(2)} {result.quoteCurrency}</strong></p><p>Example notional: {result.entryNotionalQuote.toFixed(2)} {result.quoteCurrency}. Excludes fees, financing and slippage. Not a trade recommendation.</p></div>}
 </section>
}
