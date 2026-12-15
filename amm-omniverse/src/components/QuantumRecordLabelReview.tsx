import {useState} from 'react'
import {reviewMusicDistribution} from '../runtime/QuantumMusicDistributionSplit.mjs'
function cents(value:string){if(!/^\d{1,10}(\.\d{1,2})?$/.test(value))throw Error('Enter a nonnegative USD amount with up to two decimal places');const [whole,fraction='']=value.split('.');return Number(whole)*100+Number(fraction.padEnd(2,'0'))}
const fmt=(n:number)=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(n/100)
export default function QuantumRecordLabelReview(){
 const [gross,setGross]=useState('10000'),[deductions,setDeductions]=useState('300'),[expenses,setExpenses]=useState('1000')
 let result:ReturnType<typeof reviewMusicDistribution>|null=null,error='',cost=0
 try{cost=cents(expenses);result=reviewMusicDistribution({grossMinor:cents(gross),deductionsMinor:cents(deductions),currency:'USD'})}catch(e){error=e instanceof Error?e.message:'Invalid amount'}
 const field={fontSize:16,minHeight:44,width:'100%',boxSizing:'border-box' as const}
 return <details><summary style={{minHeight:44}}>All American Records · Royalty planning</summary><p>Illustrative local calculator, not actual receipts, balances, a private owner dashboard or payment authorization.</p><label>Eligible gross receipts (USD)<input style={field} inputMode="decimal" value={gross} onChange={e=>setGross(e.target.value)}/></label><label>Agreed deductions (USD)<input style={field} inputMode="decimal" value={deductions} onChange={e=>setDeductions(e.target.value)}/></label><label>Company operating expenses (USD)<input style={field} inputMode="decimal" value={expenses} onChange={e=>setExpenses(e.target.value)}/></label><div aria-live="polite">{error?<p>{error}</p>:result&&<dl><dt>Distributable receipts</dt><dd>{fmt(result.distributableMinor)}</dd><dt>Artist and applicable rights holders · 70%</dt><dd>{fmt(result.artistMinor)}</dd><dt>Label · 30%</dt><dd>{fmt(result.labelMinor)}</dd><dt>Label estimate after expenses, before income tax</dt><dd>{fmt(result.labelMinor-cost)}</dd></dl>}</div><p>No payouts, data storage, or network requests. Separate contractual and statutory royalties must be reviewed.</p></details>
}
