import {createHash} from 'node:crypto'
const id=v=>typeof v==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(v)
const hash=v=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v)
const surfaces=Object.freeze(['game-billboard','game-product','film-product','reel','live-overlay','xr-display'])
// Advisory contract only. Trusted caller must authenticate campaign, consent,
// content classification and rights evidence; no publishing, tracking or payment.
export function prepareHoloPlacement({campaign,placement,review},{tenantId,nowMs}={}){
 if(!id(tenantId)||!Number.isSafeInteger(nowMs)||!campaign||!placement||!review)throw new TypeError('Missing placement scope')
 if([campaign,placement,review].some(r=>r.tenantId!==tenantId)||!id(campaign.campaignId)||!id(campaign.brandId)||!id(placement.placementId)||!id(placement.productId)||!id(placement.contentId)||placement.campaignId!==campaign.campaignId||placement.brandId!==campaign.brandId||!surfaces.includes(placement.surface)||!hash(placement.assetDigest)||!hash(placement.rightsEvidenceDigest)||!['Sponsored','Advertisement','Paid partnership','Product placement'].includes(placement.disclosure))throw new TypeError('Invalid placement')
 if(campaign.active!==true||!Number.isSafeInteger(campaign.startsMs)||!Number.isSafeInteger(campaign.endsMs)||nowMs<campaign.startsMs||nowMs>=campaign.endsMs||!Array.isArray(campaign.allowedProducts)||!campaign.allowedProducts.includes(placement.productId)||!Array.isArray(campaign.allowedSurfaces)||!campaign.allowedSurfaces.includes(placement.surface))throw new TypeError('Campaign not eligible')
 if(!['general','adult','youth'].includes(review.audience)||review.audience==='youth'||review.placementId!==placement.placementId||review.campaignId!==campaign.campaignId||review.contentId!==placement.contentId||review.assetDigest!==placement.assetDigest||review.editorialApproved!==true||review.consentActive!==true||review.categoryApproved!==true||!hash(review.evidenceDigest)||!Number.isSafeInteger(review.expiresMs)||nowMs>=review.expiresMs)throw new TypeError('Review not eligible')
 if(placement.surface==='xr-display'&&placement.nonXrFallback!==true)throw new TypeError('Missing accessible fallback')
 const draft={tenantId,campaignId:campaign.campaignId,brandId:campaign.brandId,placementId:placement.placementId,contentId:placement.contentId,productId:placement.productId,surface:placement.surface,assetDigest:placement.assetDigest,rightsEvidenceDigest:placement.rightsEvidenceDigest,disclosure:placement.disclosure,reviewDigest:review.evidenceDigest,expiresMs:Math.min(campaign.endsMs,review.expiresMs)}
 return {...draft,placementDigest:createHash('sha256').update(JSON.stringify(['tryamm-placement-v1',draft])).digest('hex'),eligibleForIntegrationReview:true,published:false,payable:false,requiresIndependentVerification:true}
}
