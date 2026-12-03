// Advisory checklist only: browser inputs are NOT verified evidence or authorization.
export const REQUIRED_SOURCING_EVIDENCE=Object.freeze(['supplierIdentity','confidentialityReview','designOwnershipReview','trademarkClearanceReview','sampleQualityReview','quantityAgreement','originReview','classificationReview','customsValueReview','landedCostReview','authorizedHumanReview'])
export function sourcingReview(evidence={}){
 const missing=REQUIRED_SOURCING_EVIDENCE.filter(key=>evidence?.[key]!==true)
 return {missing,checklistComplete:missing.length===0,verified:false,awardAuthorized:false,purchaseAuthorized:false,shareConfidentialDesignsAuthorized:false,tariffReliefGuaranteed:false,advisoryOnly:true}
}
export const SOURCING_RESEARCH_FEATURES=Object.freeze([
 'IP Shield','Supplier Passport','Sample Exchange','Tooling Vault','Private Label Factory','Supplier Auction','Quality Guardian','Tariff Oracle','Global Purchasing Alliance','Supply Twin','Anti-Counterfeit Passport','Reorder AI'
])
