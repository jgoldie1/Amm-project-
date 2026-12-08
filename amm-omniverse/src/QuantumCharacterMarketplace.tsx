import {useState} from 'react'
const styles=['Cartoon','Manga / Anime','Articulated 3D','Holographic'] as const
const offers=[['Manual creator',0],['Cartoon character',999],['Manga / Anime character',1999],['Photo-based 3D character',4999],['Full-body character',9999],['Holographic character',14999],['Commercial representative',49900]] as const
export default function QuantumCharacterMarketplace(){
 const [name,setName]=useState(''),[style,setStyle]=useState<string>(styles[0]),[price,setPrice]=useState('19.99'),[rights,setRights]=useState(false),[original,setOriginal]=useState(false),[notice,setNotice]=useState('')
 const cents=Math.round(Number(price)*100)
 const valid=!!name.trim()&&rights&&original&&/^\d{1,5}(\.\d{1,2})?$/.test(price)&&Number.isSafeInteger(cents)&&cents>=100&&cents<=1000000
 const creatorCents=valid?Math.floor(cents*70/100):0
 function download(){
  if(!valid)return
  const data={version:1,title:name.trim(),style,priceCents:cents,currency:'USD',creatorShareCents:creatorCents,platformShareCents:cents-creatorCents,rightsAttested:true,originalNonBiometricDesign:true,rightsVerified:false,licenseIssued:false,published:false,paymentEnabled:false,payoutAuthorized:false,status:'local-listing-draft'}
  const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
  const a=document.createElement('a');a.href=url;a.download='TRYAMM-character-listing-draft.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);setNotice('Draft exported. No listing was published, license issued or payment collected.')
 }
 return <section id="character-marketplace"><h2>Quantum Character Marketplace</h2><p>Prepare original character designs for future rights-reviewed licensing. No facial captures, biometric measurements, third-party likenesses or private photos may be included in marketplace listings.</p><h3>Proposed character products</h3><ul>{offers.map(([title,amount])=><li key={title}>{title} — {amount?'$'+(amount/100).toFixed(2):'Free'}</li>)}</ul><p>Prices are proposals, not purchasable offers. Character reconstruction and commercial delivery are not certified.</p><h3>Prepare a creator listing</h3><label>Original design title<input maxLength={80} value={name} onChange={e=>setName(e.target.value)}/></label><label>Character style<select value={style} onChange={e=>setStyle(e.target.value)}>{styles.map(s=><option key={s}>{s}</option>)}</select></label><label>Proposed license price in USD<input inputMode="decimal" value={price} onChange={e=>setPrice(e.target.value)}/></label><label><span><input type="checkbox" checked={rights} onChange={e=>setRights(e.target.checked)}/> I hold the necessary rights to this original design.</span></label><label><span><input type="checkbox" checked={original} onChange={e=>setOriginal(e.target.checked)}/> This listing excludes biometric data and real-person likenesses.</span></label>{valid&&<p>Illustrative 70/30 split before fees and taxes: creator ${(creatorCents/100).toFixed(2)}; platform ${((cents-creatorCents)/100).toFixed(2)}.</p>}<button disabled={!valid} onClick={download}>Download character listing draft</button><p role="status">{notice}</p></section>
}
