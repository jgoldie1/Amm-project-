// Proposed 2027 quotes only; no billing or fulfillment authorization.
export const TEMPLATE_TIERS = {
 starter: {priceCents:4900,label:'DIY Starter'},
 premium: {priceCents:9900,label:'Premium design proposal'},
 advanced: {priceCents:12900,label:'Advanced industry proposal'},
} as const
// Explicit allocation, preserving affordable entry choices. Premium feature delivery
// needs certification before these quotes can become payable offers.
const advanced = new Set(['27','37','38','39','45','46','66','77','78','81','82','83','84','85','90','92','93','94','95','96','102','107','111','112','113','117','118','120','121','122','125','126','127','128','129','130','131','134','135','136'])
const premium = new Set(['17','18','19','20','21','22','23','24','25','26','28','29','30','31','32','33','34','35','40','41','42','43','44','47','48','49','50','51','52','53','54','55','56','57','58','59','60','61','62','63','64','65','67','68','69','70','71','72','73','74','75','76','79','80','86','87','88','89','91','97','98','99','100','101','103','104','105','106','108','109','110','114','115','116','119','123','124','132','133'])
export function proposedTier(id:string):keyof typeof TEMPLATE_TIERS {return advanced.has(id)?'advanced':premium.has(id)?'premium':'starter'}
export const DIGITAL_PRODUCT_OFFERS = [
 {id:'startup-guide',name:'Industry startup guide',priceCents:1900},
 {id:'business-plan',name:'Business plan workbook',priceCents:2900},
 {id:'ai-workflows',name:'AI workflow package',priceCents:3900},
 {id:'startup-bundle',name:'Startup planning bundle',priceCents:4900},
 {id:'qr-kit',name:'QR marketing kit',priceCents:4900},
 {id:'social-kit',name:'Social media content kit',priceCents:4900},
 {id:'funding-kit',name:'Funding preparation workbook',priceCents:7900},
 {id:'branding-kit',name:'Branding and marketing kit',priceCents:9900},
 {id:'training',name:'Business training course proposal',priceCents:4900},
 {id:'promo-reel',name:'Promotional reel proposal',priceCents:9900},
 {id:'full-toolkit',name:'Complete digital business toolkit',priceCents:19900},
] as const
export function digitalOffersFor(templateId:string,templateName:string){return DIGITAL_PRODUCT_OFFERS.map(offer=>({...offer,sku:'2027:'+templateId+':'+offer.id,templateId,title:templateName+' · '+offer.name,status:'planned-not-deliverable' as const,purchaseEnabled:false as const}))}
export const DIY_STARTER_TERMS = {
 included:['One-business editable responsive HTML starter','Business-supplied text, photo and brand colors','Contact links and accessibility controls','Free preview and downloadable HTML draft'],
 excluded:['Domain purchase or transfer','Hosting and managed installation','Live checkout or booking','Custom coding and ongoing managed maintenance','Guaranteed SEO results or business income'],
 domainOwnership:'Customer retains control of their existing domain; no transfer required.',
 assurance:'Separate agreed service; DIY alone does not include managed annual assurance.',
 status:'proposed-not-payable',
} as const
