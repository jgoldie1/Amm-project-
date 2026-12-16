import { useMemo, useState } from 'react'
import { ANIYAH_LEGACY_POLICY, ANIYAH_PRODUCTION_BOUNDARY, buildAniyahQuote, canReviewAniyahSandbox, transferFingerprint, type AniyahQuote } from '../services/aniyahPay'
import { PAYMENT_RAILS, PAYMENT_RAIL_PRODUCTION_BOUNDARY } from '../services/paymentRails'

type Props={onClose:()=>void}

export default function AniyahPayCenter({onClose}:Props){
  const [amount,setAmount]=useState('100')
  const [sourceCurrency,setSourceCurrency]=useState('USD')
  const [destinationCurrency,setDestinationCurrency]=useState('USD')
  const [recipient,setRecipient]=useState('')
  const [illustrativeFx,setIllustrativeFx]=useState('')
  const [quote,setQuote]=useState<AniyahQuote|null>(null)
  const [confirmed,setConfirmed]=useState(false)
  const [message,setMessage]=useState('')
  const currencies=['USD','EUR','GBP','NGN','GHS','KES','ZAR','UGX','TZS','RWF','ZMW']
  const canConfirm=useMemo(()=>canReviewAniyahSandbox(quote,recipient,Number(amount),sourceCurrency,destinationCurrency,confirmed),[quote,recipient,amount,sourceCurrency,destinationCurrency,confirmed])
  function invalidateQuote(){setQuote(null);setConfirmed(false);setMessage('')}
  const box:React.CSSProperties={background:'linear-gradient(155deg,#071723,#061019)',border:'1px solid #21415a',borderRadius:16,padding:14,boxShadow:'0 14px 36px #0005'}
  const btn:React.CSSProperties={background:'#0d2633',border:'1px solid #4fe3ff66',color:'#bff6ff',borderRadius:10,padding:'10px 12px',cursor:'pointer',fontFamily:'monospace',fontWeight:800}
  function makeQuote(){
    const next=buildAniyahQuote({amount:Number(amount),sourceCurrency,destinationCurrency,fxRate:sourceCurrency===destinationCurrency?1:Number(illustrativeFx)})
    setQuote(next);setConfirmed(false);setMessage(next.reasons.join(' '))
  }
  function confirmSandbox(){
    if(!quote||!canConfirm) return
    setConfirmed(true)
    setMessage(`Sandbox transfer draft reviewed. ID ${transferFingerprint(quote,recipient).slice(0,42)}… No real money moved.`)
  }
  return <div role="dialog" aria-label="Aniyah Pay" style={{position:'fixed',inset:0,zIndex:10140,background:'radial-gradient(circle at 50% 0,#132b42 0,#02060f 48%)',color:'#eefcff',fontFamily:'monospace',overflowY:'auto'}}>
    <div style={{maxWidth:920,margin:'0 auto',padding:'max(16px,env(safe-area-inset-top)) 16px 42px'}}>
      <header style={{display:'flex',gap:12,alignItems:'center',justifyContent:'space-between',flexWrap:'wrap'}}><div style={{display:'flex',gap:12,alignItems:'center'}}><button style={btn} onClick={onClose}>← StreetVerse</button><div><div style={{fontSize:10,color:'#78ffb4',letterSpacing:2,fontWeight:900}}>HOLO FON • GLOBAL COMMERCE</div><h2 style={{margin:'2px 0',color:'#4fe3ff'}}>Aniyah Pay</h2><div style={{fontSize:10,color:'#8aa9b9'}}>Send • request • split • creator payouts • marketplace • cross-border</div></div></div></header>
      <section style={{...box,marginTop:14,borderColor:'#4fe3ff55'}}><div style={{fontSize:10,color:'#4fe3ff',fontWeight:900,letterSpacing:2}}>OMNI PAYMENT ROUTER</div><h1 style={{margin:'6px 0 8px',fontSize:'clamp(24px,5vw,42px)',lineHeight:1}}>Domestic P2P preview + global adapter targets</h1><div style={{fontSize:11,color:'#b7cad5',lineHeight:1.7}}>Aniyah identifies adapter candidates by corridor and can retain fallback rails. The game economy and real-money economy stay separate. Live provider submission stays server-side and compliance-gated.</div></section>
      <section style={{...box,marginTop:12}}><div style={{fontSize:10,color:'#4fe3ff',fontWeight:900,letterSpacing:2}}>ADAPTER NETWORK</div><div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(145px,1fr))',gap:8,marginTop:10}}>{PAYMENT_RAILS.map(rail=><div key={rail.id} style={{background:'#071722bb',border:'1px solid #19384a',borderRadius:10,padding:9}}><div style={{fontSize:10,fontWeight:900,color:'#aef5ff'}}>{rail.name}</div><div style={{fontSize:8,color:rail.status==='configured'?'#78ffb4':'#e8b944',marginTop:4}}>{rail.status.toUpperCase()}</div></div>)}</div><div style={{fontSize:9,color:'#8fa6b4',lineHeight:1.6,marginTop:10}}>{PAYMENT_RAIL_PRODUCTION_BOUNDARY}</div></section>
      <section style={{...box,marginTop:12}}><h3 style={{marginTop:0}}>Create sandbox transfer quote</h3><div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(160px,1fr))',gap:10}}><label>Send amount<input value={amount} onChange={e=>{setAmount(e.target.value);invalidateQuote()}} inputMode="decimal" style={{width:'100%',marginTop:5,padding:10,boxSizing:'border-box',background:'#04101a',color:'#fff',border:'1px solid #21415a',borderRadius:8}}/></label><label>From<select value={sourceCurrency} onChange={e=>{setSourceCurrency(e.target.value);setIllustrativeFx('');invalidateQuote()}} style={{width:'100%',marginTop:5,padding:10,background:'#04101a',color:'#fff',border:'1px solid #21415a',borderRadius:8}}>{currencies.map(c=><option key={c}>{c}</option>)}</select></label><label>To<select value={destinationCurrency} onChange={e=>{setDestinationCurrency(e.target.value);setIllustrativeFx('');invalidateQuote()}} style={{width:'100%',marginTop:5,padding:10,background:'#04101a',color:'#fff',border:'1px solid #21415a',borderRadius:8}}>{currencies.map(c=><option key={c}>{c}</option>)}</select></label>{sourceCurrency!==destinationCurrency&&<label>Illustrative exchange rate (not live)<input inputMode="decimal" value={illustrativeFx} onChange={e=>{setIllustrativeFx(e.target.value);invalidateQuote()}} placeholder="Destination units per source unit" style={{width:'100%',boxSizing:'border-box',padding:10}}/></label>}</div><button style={{...btn,marginTop:12}} onClick={makeQuote}>Get sandbox estimate</button></section>
      {quote&&<section style={{...box,marginTop:12,borderColor:quote.status==='quoted'?'#78ffb455':'#ffbf6955'}}><div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(145px,1fr))',gap:8}}>{[['PROVIDER',quote.provider?.toUpperCase()??'NONE'],['FALLBACKS',quote.fallbackProviders.slice(0,3).map(p=>p.toUpperCase()).join(' • ')||'NONE'],['ANIYAH FEE',`${quote.sourceCurrency} ${quote.platformFee.toFixed(2)}`],['PROVIDER EST.',`${quote.sourceCurrency} ${quote.providerFeeEstimate.toFixed(2)}`],['ILLUSTRATIVE FX',quote.fxRate>0?String(quote.fxRate):'UNAVAILABLE'],['RECIPIENT EST.',quote.status==='quoted'?`${quote.destinationCurrency} ${quote.recipientAmount.toFixed(2)}`:'UNAVAILABLE'],['MODE',quote.mode.toUpperCase()]].map(([k,v])=><div key={k} style={{background:'#071722bb',border:'1px solid #19384a',borderRadius:10,padding:9}}><div style={{fontSize:8,color:'#66899a'}}>{k}</div><div style={{fontSize:11,fontWeight:900,color:'#aef5ff',marginTop:4}}>{v}</div></div>)}</div><label style={{display:'block',marginTop:12}}>Recipient<input value={recipient} onChange={e=>{setRecipient(e.target.value);setConfirmed(false);setMessage('')}} placeholder="fictional recipient alias" style={{width:'100%',marginTop:5,padding:10,boxSizing:'border-box',background:'#04101a',color:'#fff',border:'1px solid #21415a',borderRadius:8}}/></label><button disabled={!canConfirm} style={{...btn,marginTop:10,opacity:canConfirm?1:.5}} onClick={confirmSandbox}>Confirm sandbox transfer</button></section>}
      {message&&<div role="status" style={{...box,marginTop:12,borderColor:confirmed?'#78ffb455':'#e8b94455',fontSize:10,lineHeight:1.6}}>{message}</div>}
      <section style={{...box,marginTop:12,fontSize:12,lineHeight:1.6}}><h3>Enterprise ownership plan</h3><p>{ANIYAH_LEGACY_POLICY.enterprise} is intended for Aniyah. Founder-confirmed planning allocation: 50% Aniyah and 50% founder of distributable app fee revenue until age {ANIYAH_LEGACY_POLICY.temporaryFeeShareUntilAge}; a signed agreement remains required. Intended post-transition allocation is 100% of distributable app fee revenue to Aniyah. Customer transfer principal and studio earnings are excluded. This plan does not establish ownership, verify guardianship or authorize payouts.</p></section>
      <section style={{...box,marginTop:12,borderColor:'#e8b94466',fontSize:10,color:'#a8bbc4',lineHeight:1.65}}><b style={{color:'#e8b944'}}>Production boundary:</b> {ANIYAH_PRODUCTION_BOUNDARY}</section>
      <section style={{...box,marginTop:12,fontSize:10,color:'#8fa6b4',lineHeight:1.7}}>Flow: STREETVERSE / LIVE / REELS / MARKETPLACE → HOLO FON → ANIYAH PAY → OMNI ROUTER → APPROVED RAIL + FALLBACK → VERIFIED WEBHOOK → LEDGER / INTERNAL BLOCKCHAIN → RECEIPT → OMNI WALLET → COMMAND NEXUS.</section>
    </div>
  </div>
}
