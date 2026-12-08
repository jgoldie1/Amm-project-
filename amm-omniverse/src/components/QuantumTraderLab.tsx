import {useState} from 'react'
import {comparePaperScenario,SCENARIOS,type Scenario,type PaperResult} from '../runtime/quantumPaperScenario.mjs'
const control={minHeight:48,padding:'10px 14px',background:'#173a49',color:'#fff',border:'1px solid #71b5c7',borderRadius:10,fontSize:16} as const
const money=(c:number)=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(c/100)
export default function QuantumTraderLab(){
 const [scenario,setScenario]=useState<Scenario>('rising'),[exposure,setExposure]=useState(10),[stop,setStop]=useState(5),[result,setResult]=useState<PaperResult|null>(null),[message,setMessage]=useState('')
 const clear=()=>{setResult(null);setMessage('Settings changed. Run a new simulation.')}
 const run=()=>{try{setResult(comparePaperScenario({scenario,maxExposureBps:exposure*100,maxDrawdownBps:stop*100}));setMessage('Fictional simulation complete. No orders sent.')}catch{setResult(null);setMessage('Simulation failed. Check settings.')}}
 const download=()=>{if(!result)return;const url=URL.createObjectURL(new Blob([JSON.stringify(result,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='OmniExchange-fictional-strategy-report.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1500)}
 return <section aria-label="Quantum Trading Laboratory" style={{display:'grid',gap:12,padding:16,border:'1px solid #71b5c7',borderRadius:14,background:'#102331'}}>
 <h2>Quantum Trading Laboratory</h2><p>Compare an offline adaptive signal prototype with fixed initial exposure and cash. Fictional prices only. No live trading, real returns or deposits.</p>
 <label>Fictional scenario <select aria-label="Fictional scenario" style={control} value={scenario} onChange={e=>{setScenario(e.target.value as Scenario);clear()}}>{SCENARIOS.map(s=><option key={s} value={s}>{s}</option>)}</select></label>
 <label>Virtual exposure target: {exposure}% <input aria-label="Virtual exposure target" type="range" min={1} max={25} value={exposure} onChange={e=>{setExposure(Number(e.target.value));clear()}}/></label>
 <label>Drawdown stop threshold: {stop}% <input aria-label="Drawdown stop threshold" type="range" min={1} max={20} value={stop} onChange={e=>{setStop(Number(e.target.value));clear()}}/></label>
 <p>Simulated fee: 0.1% per transaction. Losses can exceed the stop threshold.</p>
 <button style={control} onClick={run}>RUN PAPER ROBOT</button><p role="status">{message}</p>
 {result&&<div aria-label="Fictional strategy results" style={{display:'grid',gap:8}}>
 <p>Initial virtual cash: {money(result.robot.initialCashCents)}</p><p>Robot ending cash: <strong>{money(result.robot.endingCashCents)}</strong></p><p>Fixed exposure benchmark: {money(result.benchmark.endingCashCents)}</p><p>Cash benchmark: {money(result.cashBaselineCents)}</p><p>Robot fees: {money(result.robot.feesCents)} · Simulated fills: {result.robot.trades.length}</p><p>Maximum drawdown: {(result.robot.maxDrawdownBps/100).toFixed(2)}% · {result.robot.stopped?'Stop threshold triggered':'Stop threshold not triggered'}</p>
 <details><summary style={{minHeight:48}}>View simulated order journal</summary><div style={{maxHeight:240,overflowY:'auto'}}>{result.robot.trades.map((t,i)=><p key={i}>Bar {t.bar}: {t.side} {t.units} units at {money(t.price)} · fee {money(t.feeCents)}</p>)}</div></details>
 <button style={control} onClick={download}>DOWNLOAD PAPER REPORT</button><button style={control} onClick={()=>{setResult(null);setMessage('Simulation results cleared.')}}>CLEAR RESULTS</button><p>{result.warning}</p></div>}
 </section>
}
