// Proposed 2027 list prices. Quotes only; this module cannot charge a customer.
// Keep the original 16 entry-level offers unchanged. More complex sample designs
// have higher DIY list prices, not a promise of licensed or live services.
const advancedIds = new Set(['27','38','39','45','46','65','66','67','68','69','75','77','78','81','82','83','84','85','88','90','92','93','94','95','96','98','100','101','102','107','109','111','112','113','117','118','119','120','121','122','125','126','127','128','129','130','131','134','135','136'])
export function builtinTemplatePriceCents(id:string):number {
 if(!/^(0[1-9]|[1-9][0-9]|1[0-2][0-9]|13[0-6])$/.test(id)) throw new Error('Unclassified built-in template: '+id)
 return Number(id)<=16?4900:advancedIds.has(id)?12900:9900
}
export const DIGITAL_PRODUCT_OFFERS = [
 {id:'startup-guide',name:'Industry startup guide',priceCents:1900},
 {id:'business-plan',name:'Business plan template',priceCents:2900},
 {id:'ai-workflows',name:'AI business workflow package',priceCents:3900},
 {id:'startup-bundle',name:'Startup business bundle',priceCents:4900},
 {id:'qr-marketing',name:'QR-code marketing package',priceCents:4900},
 {id:'social-content',name:'Social media content package',priceCents:4900},
 {id:'funding-prep',name:'Funding preparation package',priceCents:7900},
 {id:'branding-kit',name:'Branding and marketing kit',priceCents:9900},
 {id:'training-course',name:'Introductory business training course',priceCents:4900},
 {id:'promo-reel',name:'Promotional video reel',priceCents:9900},
 {id:'digital-toolkit',name:'Complete digital business toolkit',priceCents:19900},
] as const
export function proposedPackagePriceCents(templatePriceCents:number,packageBaseDollars:number):number {
 if(!Number.isSafeInteger(templatePriceCents)||templatePriceCents<0) throw new Error('Invalid template price')
 if(![49,149,299].includes(packageBaseDollars)) throw new Error('Unknown package')
 const cents=templatePriceCents+(packageBaseDollars-49)*100
 if(!Number.isSafeInteger(cents)) throw new Error('Price overflow')
 return cents
}
export const CUSTOMER_DELIVERY_TERMS = [
 'Free preview before purchase; agreed deliverables and full costs before payment.',
 'One business usage license; customer retains ownership of its domain and supplied content.',
 'DIY package: editable responsive starter website file with basic accessibility and SEO structure; customer manages hosting and installation.',
 'Domain registration, hosting, provider charges, advanced integrations and custom work are separate unless expressly included.',
 'Demo forms and carts are local only; no live payments or bookings are promised.',
 'Verified defects in agreed deliverables are handled under a written support policy; no unlimited maintenance.',
 'Optional subscriptions require affirmative consent. Existing free website commitments remain unchanged.',
 'Twelve months of Basic assurance applies only to eligible commissioned sites from accepted go-live after service verification; DIY purchase alone does not enroll the customer.',
] as const
