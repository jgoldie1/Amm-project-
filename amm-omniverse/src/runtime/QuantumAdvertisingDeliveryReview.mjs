// Advisory advertising product catalog; no billing or publication authority.
export const AD_PRODUCTS=Object.freeze({
 'motion-13':Object.freeze({priceCents:2900,durationSeconds:13,requirements:['asset-rights','render-validation','customer-approval']}),
 'motion-30':Object.freeze({priceCents:7900,durationSeconds:30,requirements:['asset-rights','render-validation','customer-approval']}),
 'digital-human-ad':Object.freeze({priceCents:7900,requirements:['asset-rights','likeness-consent','character-license','render-validation','customer-approval']}),
 'digital-spokesperson':Object.freeze({priceCents:14900,requirements:['asset-rights','likeness-consent','character-license','voice-consent','render-validation','customer-approval']}),
 'ai-receptionist':Object.freeze({priceCents:2900,recurring:true,requirements:['service-acceptance','privacy-review','support-readiness']}),
 'ai-sales':Object.freeze({priceCents:4900,recurring:true,requirements:['service-acceptance','privacy-review','support-readiness','outreach-review']}),
 'rp-storefront':Object.freeze({priceCents:49900,requirements:['asset-rights','service-acceptance','customer-approval']}),
 'digital-twin':Object.freeze({priceCents:250000,requirements:['asset-rights','service-acceptance','customer-approval']}),
 'sponsored-mission':Object.freeze({priceCents:null,requirements:['asset-rights','sponsor-disclosure','game-acceptance','customer-approval']})
});
export function reviewAdDelivery({productId,checks={},estimatedCostCents,previewOnly=true}={}){
 if(!Object.hasOwn(AD_PRODUCTS,productId)||!checks||typeof checks!=='object'||Array.isArray(checks)||typeof previewOnly!=='boolean'||!Number.isSafeInteger(estimatedCostCents)||estimatedCostCents<0)throw Error('Invalid advertising review');
 const p=AD_PRODUCTS[productId];const missing=p.requirements.filter(k=>!Object.hasOwn(checks,k)||checks[k]!==true);
 return Object.freeze({productId,proposedPriceCents:p.priceCents,missing:Object.freeze(missing),estimatedCostCents,estimatedContributionCents:p.priceCents===null?null:p.priceCents-estimatedCostCents,disclosure:previewOnly?'Development preview; not gameplay footage.':'Independent content verification required.',evidenceVerified:false,deliveryCertified:false,billingAuthorized:false,publicationAuthorized:false});
}
