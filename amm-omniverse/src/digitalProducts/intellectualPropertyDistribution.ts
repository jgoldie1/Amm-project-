// Distribution candidates only. No provider eligibility or ownership is implied.
export const intellectualPropertyDistribution = [
 {category:'books',division:'Kingdom Press',channels:['kdp','apple-books','google-books','kobo','payhip']},
 {category:'music',division:'All American Records',channels:['bandcamp','shopify','payhip']},
 {category:'film',division:'Isaiah AI TV',channels:['shopify','payhip']},
 {category:'wellness',division:'OmniCare 360',channels:['beacons','stan','payhip']},
 {category:'courses',division:'All American University',channels:['stan','teachable','udemy','systeme']},
 {category:'game-assets',division:'StreetVerse',channels:['gumroad','shopify']},
 {category:'website-templates',division:'TRYAMM Business Engine',channels:['etsy','gumroad','shopify']},
 {category:'software',division:'TRYAMM',channels:['whop','lemon-squeezy','gumroad']}
] as const;
export type IntellectualPropertyCategory = typeof intellectualPropertyDistribution[number]['category'];
export function distributionCandidates(category: IntellectualPropertyCategory): readonly string[] {
 return intellectualPropertyDistribution.find(item=>item.category===category)?.channels ?? [];
}
export interface RightsRecord {
 productId:string;
 provenance:'original'|'licensed'|'ai-assisted'|'customer-owned';
 evidenceRef:string;
 reviewerId:string;
 approved:boolean;
 revoked:boolean;
}
export function hasReviewedRights(record: RightsRecord, productId:string):boolean {
 return Boolean(productId.trim()) && record.productId===productId && Boolean(record.evidenceRef.trim()) && Boolean(record.reviewerId.trim()) && record.approved===true && record.revoked===false;
}
