import {builtinTemplatePriceCents,DIGITAL_PRODUCT_OFFERS} from './templatePricing2027'
export {DIGITAL_PRODUCT_OFFERS}
// Proposed 2027 quotes only; no billing or fulfillment authorization.
export const TEMPLATE_TIERS = {
 starter: {priceCents:4900,label:'DIY Starter'},
 premium: {priceCents:9900,label:'Premium design proposal'},
 advanced: {priceCents:12900,label:'Advanced industry proposal'},
} as const
// Single pricing authority for the storefront and studio. Invalid IDs fail closed.
export function proposedTier(id:string):keyof typeof TEMPLATE_TIERS {
 const cents=builtinTemplatePriceCents(id)
 switch(cents){case 4900:return 'starter';case 9900:return 'premium';case 12900:return 'advanced';default:throw new Error('Unmapped price tier')}
}
export function digitalOffersFor(templateId:string,templateName:string){return DIGITAL_PRODUCT_OFFERS.map(offer=>({...offer,sku:'2027:'+templateId+':'+offer.id,templateId,title:templateName+' · '+offer.name,status:'planned-not-deliverable' as const,purchaseEnabled:false as const}))}
export const DIY_STARTER_TERMS = {
 included:['One-business editable responsive HTML starter','Business-supplied text, photo and brand colors','Contact links and accessibility controls','Free preview and downloadable HTML draft'],
 excluded:['Domain purchase or transfer','Hosting and managed installation','Live checkout or booking','Custom coding and ongoing managed maintenance','Guaranteed SEO results or business income'],
 domainOwnership:'Customer retains control of their existing domain; no transfer required.',
 assurance:'Separate agreed service; DIY alone does not include managed annual assurance.',
 status:'proposed-not-payable',
} as const
