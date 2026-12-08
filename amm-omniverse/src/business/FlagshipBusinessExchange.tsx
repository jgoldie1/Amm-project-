import {useState} from 'react'
import {useTemplateCatalog} from './TemplateCatalogProvider'
import {TEMPLATE_SECTORS} from './templateSectors'
const flagship=[
 ['Quantum Business Opportunity Exchange','Discover business ideas and explore website samples.','preview','#opportunity-finder'],
 ['Quantum Customer Exchange','Prepare a customer request for future consent-based matching.','planning','#customer-request'],
 ['Living Business Digital Twin','Explore the existing immersive creation studio. A real business twin requires separate setup.','existing studio','/holo-lab'],
 ['Quantum Business Growth Network','Explore supplier and business collaboration planning.','planning','#growth-network'],
 ['Super VQuantum Business Guardian','Explore existing Guardian controls; commercial assurance is subject to verified scope.','existing console','/guardian'],
 ['Quantum Universal Business Passport','Explore the business operating system; identity verification and ledger anchoring require separate approval.','existing console','/business-os'],
] as const
const channels=['Quantum Business Search','Quantum Startup Cost Calculator','Quantum Local Discovery','Quantum Deal Finder','Quantum Job & Career Exchange','Quantum Supplier Exchange','Quantum Global Trade Center','Quantum Business Funding Navigator','Quantum Business Academy','Quantum Affiliate Network','Quantum Creator Marketplace','Quantum Events Network','Quantum Multilingual Search','Quantum Business Rescue','Quantum Franchise Builder']
export default function FlagshipBusinessExchange(){
 const {templates}=useTemplateCatalog()
 const [sector,setSector]=useState('All'),[budget,setBudget]=useState('any'),[query,setQuery]=useState(''),[need,setNeed]=useState(''),[requestSector,setRequestSector]=useState(''),[notice,setNotice]=useState('')
 const sectors=[...new Set(templates.map(t=>TEMPLATE_SECTORS[t.id]||'Custom'))].sort()
 const matches=templates.filter(t=>(sector==='All'||(TEMPLATE_SECTORS[t.id]||'Custom')===sector)&&(budget==='any'||t.priceCents<=Number(budget))&&[t.name,t.audience,t.description].join(' ').toLowerCase().includes(query.trim().toLowerCase()))
 // Match sample designs only. Never present a template as a verified merchant.
 const requestTerms=need.toLowerCase().match(/[\p{L}\p{N}]+/gu)?.filter(word=>word.length>=3).slice(0,30)||[]
 const requestMatches=requestSector&&requestTerms.length?templates.filter(t=>(TEMPLATE_SECTORS[t.id]||'Custom')===requestSector).map(t=>{
  const words=new Set([t.name,t.audience,t.description,...t.demo.items.map(item=>item[0])].join(' ').toLowerCase().match(/[\p{L}\p{N}]+/gu)||[])
  return {template:t,score:new Set(requestTerms.filter(term=>words.has(term))).size}
 }).filter(m=>m.score>0).sort((a,b)=>b.score-a.score||a.template.id.localeCompare(b.template.id)).slice(0,5):[]
 function exportRequest(){
  if(!need.trim()||!requestSector){setNotice('Choose a category and describe the request.');return}
  const payload={version:1,category:requestSector,request:need.trim(),status:'local-draft-not-submitted',consentToShare:false,matchConfirmed:false,suggestedTemplateIds:requestMatches.map(m=>m.template.id),chargeAuthorized:false}
  const url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}))
  const a=document.createElement('a');a.href=url;a.download='TRYAMM-customer-request-draft.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1500)
  setNotice('Draft downloaded. No business was contacted, no request was posted, and no fee was charged.')
 }
 return <section id="business-omniverse" aria-labelledby="business-omniverse-title">
 <p className="eyebrow">NEW YEAR · NEW MARKET · 2027</p><h2 id="business-omniverse-title">The TRYAMM Business Omniverse</h2>
 <p>Discover it. Build it. Launch it. Grow it. Protect it. Explore business website samples and free planning tools before deciding what to buy.</p>
 <p><strong>{templates.length} catalog listings</strong> · proposed website and digital product packages. Live checkout and paid fulfillment are not enabled.</p>
 <div className="template-actions"><a className="studio-jump" href="#business-catalog">Explore website designs</a><a className="studio-jump" href="#template-store">Create a free website preview</a><a className="studio-jump" href="#funding-hub">Prepare a funding plan</a></div>
 <h3>Six flagship business experiences</h3><div className="catalog-grid">{flagship.map(([name,description,status,href])=><article key={name} className="quote"><h4>{name}</h4><p>{description}</p><p>Status: {status}</p><a className="studio-jump" href={href}>Explore {name}</a></article>)}</div>
 <section id="opportunity-finder" aria-labelledby="opportunity-title"><h3 id="opportunity-title">Find a business opportunity</h3><p>Filter by the proposed DIY website price only, not the cost of starting a business. Results are sample business ideas, not income forecasts.</p>
 <div className="template-form"><label>Opportunity category<select value={sector} onChange={e=>setSector(e.target.value)}><option>All</option>{sectors.map(s=><option key={s}>{s}</option>)}</select></label><label>Maximum DIY website budget<select value={budget} onChange={e=>setBudget(e.target.value)}><option value="any">Any</option><option value="4900">$49</option><option value="9900">$99</option><option value="12900">$129</option></select></label><label>Search business opportunities<input value={query} maxLength={120} onChange={e=>setQuery(e.target.value)}/></label></div>
 <p aria-live="polite">{matches.length} matching business ideas</p><ul>{matches.slice(0,12).map(t=><li key={t.id}><a href={'/site-demo.html?template='+encodeURIComponent(t.id)}>{t.name} · ${(t.priceCents/100).toFixed(2)} proposed DIY</a></li>)}</ul>{matches.length>12&&<p>Showing the first 12. Refine the filters or <a href="#business-catalog">browse the full catalog</a>.</p>}</section>
 <section id="customer-request"><h3>Customer Exchange · local request draft</h3><p>Prepare a request without posting it. Do not enter contact details, private records, or payment information.</p><div className="template-form"><label>Requested business category<select value={requestSector} onChange={e=>setRequestSector(e.target.value)}><option value="">Choose a category</option>{sectors.map(s=><option key={s}>{s}</option>)}</select></label><label>Describe the service you need<textarea maxLength={500} value={need} onChange={e=>setNeed(e.target.value)}/></label><button type="button" disabled={!need.trim()||!requestSector} onClick={exportRequest}>Download customer request draft</button><p role="status">{notice}</p><div aria-live="polite"><h4>Related sample business designs</h4><p>Keyword matches only; these are website templates, not verified service providers or available appointments.</p>{requestMatches.length?<ul>{requestMatches.map(({template:t})=><li key={t.id}><a href={'/site-demo.html?template='+encodeURIComponent(t.id)}>{t.name} — sample website</a></li>)}</ul>:<p>No sample matches yet. Select a category and describe a service using specific words.</p>}</div></div></section>
 <section id="growth-network"><h3>Business Growth Network · planning</h3><p>Prepare supplier, referral and joint promotion opportunities. Do not publish personal information or promise referrals. <a href="#template-store">Open business planning tools</a>.</p></section>
 <details><summary>Fifteen future discovery and growth channels</summary><p>Planned capabilities, not independent launched services.</p><ul>{channels.map(name=><li key={name}>{name}</li>)}</ul></details>
 </section>
}
