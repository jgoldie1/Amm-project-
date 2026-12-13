import {useState} from 'react'
import {reviewStewardshipBudget} from './runtime/QuantumStewardshipBudget'
const fields=[['companyRevenueMinor','Company revenue after merchant, creator and scout shares'],['operatingCostMinor','Operating costs'],['taxAndRefundReserveMinor','Tax and refund reserves'],['communityBudgetMinor','Proposed community support']] as const
const money=(n:number)=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(n/100)
function cents(value:string){
 if(!/^\d{1,10}(\.\d{1,2})?$/.test(value))throw Error('Enter an amount in dollars with up to two decimal places')
 const [whole,fraction='']=value.split('.')
 return Number(whole)*100+Number(fraction.padEnd(2,'0'))
}
export default function QuantumStewardshipPanel(){
 const [values,setValues]=useState(['1000','400','200','100']),[result,setResult]=useState<ReturnType<typeof reviewStewardshipBudget>|null>(null),[status,setStatus]=useState('')
 function review(){try{const [companyRevenueMinor,operatingCostMinor,taxAndRefundReserveMinor,communityBudgetMinor]=values.map(cents);setResult(reviewStewardshipBudget({companyRevenueMinor,operatingCostMinor,taxAndRefundReserveMinor,communityBudgetMinor}));setStatus('Local planning estimate prepared. No funds transferred.')}catch{setResult(null);setStatus('Review amounts and enter valid nonnegative dollar values.')}}
 return <section aria-label="Stewardship budget review"><h2>Quantum Stewardship Economy</h2><p>Illustrative company budget, not connected accounts or accounting records. Enter revenue only after existing merchant and commission obligations. No payment, donation, tax computation or allocation changes.</p>{fields.map(([key,label],i)=><label key={key}>{label} (USD)<input type="text" inputMode="decimal" maxLength={13} value={values[i]} onChange={e=>{setValues(v=>v.map((x,j)=>j===i?e.target.value:x));setResult(null);setStatus('')}}/></label>)}<button type="button" onClick={review}>Review illustrative budget</button><p role="status">{status}</p>{result&&<dl><dt>Available before community support</dt><dd>{money(result.availableMinor)}</dd><dt>Remaining after proposed support</dt><dd>{money(result.remainingMinor)}</dd><dt>Review outcome</dt><dd>{result.affordable?'Within supplied budget; human review required':'Revise budget: insufficient available funds'}</dd></dl>}</section>
}
