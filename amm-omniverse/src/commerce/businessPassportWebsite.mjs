const escapeHtml=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
export function compileBusinessPreview(passport){
 if(passport?.status!=='approved'||!passport.consent?.permitsAiDraft||passport.consent?.revokedAt||!passport.consent?.authorizedBy?.trim()||!passport.businessName?.trim())throw new Error('Owner-approved authorized draft required')
 const name=escapeHtml(passport.businessName.trim())
 const facts=(passport.extractedFacts??[]).filter(f=>f.ownerDecision==='accepted'&&['product','menu_item','hours','layout_note'].includes(f.field)).slice(0,100)
 const items=facts.map(f=>'<li><strong>'+escapeHtml(f.field.replaceAll('_',' '))+'</strong>: '+escapeHtml(f.value)+'</li>').join('')
 return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src &apos;none&apos;; style-src &apos;unsafe-inline&apos;"><title>'+name+'</title><style>body{font:18px system-ui;margin:0;background:#f5f7fa;color:#172337}main{max-width:760px;margin:auto;padding:32px}header{background:#17354d;color:white;padding:32px;border-radius:18px}li{padding:12px}small{display:block;margin-top:24px}</style></head><body><main><header><p>TRYAMM BUSINESS PREVIEW</p><h1>'+name+'</h1><p>Owner-reviewed draft — not a live store</p></header><h2>Explore the business</h2><ul>'+items+'</ul><small>Preview only. No orders, payments or publication enabled.</small></main></body></html>'
}
