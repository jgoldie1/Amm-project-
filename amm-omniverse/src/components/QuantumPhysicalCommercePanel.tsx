import {PHYSICAL_PROVIDER_LINKS,PHYSICAL_PRODUCT_LINES,publicProductLink,PHYSICAL_RELEASE_POLICY} from '../data/QuantumPhysicalCommerce'
export default function QuantumPhysicalCommercePanel({logisticsOnly=false}:{logisticsOnly?:boolean}){
 const providers=PHYSICAL_PROVIDER_LINKS.filter(p=>logisticsOnly?['easypost','turo'].includes(p.id):p.id!=='turo')
 const link:React.CSSProperties={display:'inline-flex',alignItems:'center',minHeight:48,padding:'8px 12px',borderRadius:8,border:'1px solid #6596b0',color:'#d9efff',textDecoration:'none',background:'#101c28'}
 return <section aria-label="Quantum physical commerce integrations" style={{marginTop:12,padding:16,border:'1px solid #6596b0',borderRadius:14}}>
  <h2>{logisticsOnly?'Quantum Logistics • tracking providers':'Quantum Print Network • HoloCard products'}</h2>
  <p>Provider setup links only. Live orders, location feeds and automatic charges are disabled until credentials, authorization and acceptance tests pass.</p>
  <div style={{display:'grid',gap:8}}>{providers.map(p=><article key={p.id}><strong>{p.label}</strong><p>{p.capability} • {p.mode}</p><a style={link} href={p.url} target="_blank" rel="noopener noreferrer">OPEN PROVIDER DOCUMENTATION</a></article>)}</div>
  {!logisticsOnly&&<><h3>Physical-to-digital product destinations</h3><p>Public links for future QR printing. These are not serial-number verification, purchase, private tracking or ownership credentials.</p>{PHYSICAL_PRODUCT_LINES.map(p=><article key={p.id}><a style={link} href={publicProductLink(p.id)}>{p.label}</a></article>)}</>}
  <p>Public precise location: {PHYSICAL_RELEASE_POLICY.publicPreciseLocation?'enabled':'disabled'} • Live fulfillment: disabled • QR entitlement: disabled</p>
 </section>
}
