import {useMemo,useState} from 'react'
import {HOLO_MISSIONS,holoMarketReplay,reviewHoloMission} from '../runtime/OmniExchangeHoloAcademy.mjs'
const control={minHeight:48,padding:12,borderRadius:10,border:'1px solid #3d8b9c',background:'#0b2636',color:'#eefcff',fontSize:16,cursor:'pointer'} as const
export default function OmniExchangeHoloAcademy(){
 const [market,setMarket]=useState<'stock'|'forex'>('stock'),[completed,setCompleted]=useState<string[]>([]),[step,setStep]=useState(0),[feedback,setFeedback]=useState('')
 const data=useMemo(()=>holoMarketReplay(market),[market])
 const xp=HOLO_MISSIONS.filter(m=>completed.includes(m.id)).reduce((n,m)=>n+m.xp,0)
 const min=Math.min(...data.prices),max=Math.max(...data.prices)
 const points=data.prices.map((p,i)=>[16+i*308/(data.prices.length-1),130-(p-min)*110/Math.max(1,max-min)])
 const mission=HOLO_MISSIONS[step]
 function answer(i:number){const result=reviewHoloMission(completed,mission.id,i);setCompleted(result.completed);setFeedback((result.correct?'Correct. ':'Review and try again. ')+result.feedback)}
 return <section id="holo-academy" aria-label="OmniExchange holographic learning arena" style={{padding:16,border:'1px solid #39798d',borderRadius:16,background:'radial-gradient(ellipse at top,#12394c,#081623 70%)',color:'#eefcff',display:'grid',gap:12}}>
 <header><p style={{color:'#8eece9',fontSize:13,letterSpacing:2}}>HOLO TRADING ARENA · EDUCATION</p><h2>OmniExchange Holo Academy</h2><p>Screen-based holographic styling, not optical projection or live market data. Learn without deposits or real trades.</p></header>
 <label>Learning market <select style={control} value={market} onChange={e=>setMarket(e.target.value==='forex'?'forex':'stock')}><option value="stock">Fictional stock</option><option value="forex">Fictional currency exposure</option></select></label>
 <svg viewBox="0 0 340 160" role="img" aria-label={'Synthetic '+market+' price series, '+data.prices.length+' observations'} style={{width:'100%',maxHeight:240,background:'#07131f',borderRadius:12}}>{[20,50,80,110,140].map(y=><line key={y} x1="16" x2="324" y1={y} y2={y} stroke="#214653" strokeDasharray="4 5"/>)}<polyline points={points.map(p=>p.join(',')).join(' ')} fill="none" stroke="#79e9e8" strokeWidth="2.5"/>{data.replay.orders.map(o=><circle key={o.fillIndex} cx={points[o.fillIndex][0]} cy={points[o.fillIndex][1]} r="4" fill="#f4d38c" stroke="#07131f"/>)}<text x="16" y="153" fontSize="10" fill="#b4d5dc">SYNTHETIC REPLAY · dots = practice fills</text></svg>
 <details><summary style={{minHeight:48,cursor:'pointer'}}>Accessible replay data and practice fills</summary><ol>{data.prices.map((p,i)=><li key={i}>Observation {i+1}: {p} fictional cents {data.replay.orders.filter(o=>o.fillIndex===i).map(o=>' · simulated '+o.side).join('')}</li>)}</ol></details>
 <p>Simulated fills: {data.replay.orders.length}. Risk halt: {data.replay.halted?'triggered':'not triggered'}. No profit-based rewards.</p>
 <div><strong>Learning progress: {completed.length}/{HOLO_MISSIONS.length} · {xp} learning XP</strong><progress aria-label="Completed learning missions" value={completed.length} max={HOLO_MISSIONS.length} style={{display:'block',width:'100%'}}/><p>Session-only achievements. XP cannot be redeemed, transferred or used for trading.</p></div>
 <nav aria-label="Choose learning mission" style={{display:'flex',gap:8,flexWrap:'wrap'}}>{HOLO_MISSIONS.map((m,i)=><button type="button" key={m.id} style={control} aria-pressed={step===i} onClick={()=>{setStep(i);setFeedback('')}}>{m.title}{completed.includes(m.id)?' · completed':''}</button>)}</nav>
 <h3>{mission.title}</h3><p>{mission.question}</p>{mission.options.map((o,i)=><button type="button" key={o} style={{...control,textAlign:'left'}} onClick={()=>answer(i)}>{o}</button>)}<p role="status" aria-live="polite">{feedback}</p>
 <button type="button" style={control} onClick={()=>{setCompleted([]);setStep(0);setFeedback('Learning session reset.')}}>Reset learning session</button><p>Practice achievement, not an accredited credential or a trading recommendation.</p></section>
}
