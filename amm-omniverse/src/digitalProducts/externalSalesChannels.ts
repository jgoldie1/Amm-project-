// Candidate sales destinations, not connected provider accounts.
export const digitalSalesChannels = [
 ['beacons','https://beacons.ai'],['etsy','https://www.etsy.com/sell'],['stan','https://stan.store'],['payhip','https://payhip.com'],['gumroad','https://gumroad.com'],['shopify','https://www.shopify.com'],['kdp','https://kdp.amazon.com'],['google-books','https://play.google.com/books/publish/'],['apple-books','https://authors.apple.com'],['kobo','https://www.kobo.com/writinglife'],['whop','https://whop.com'],['ko-fi','https://ko-fi.com'],['patreon','https://www.patreon.com'],['teachable','https://teachable.com'],['udemy','https://www.udemy.com'],['systeme','https://systeme.io'],['lemon-squeezy','https://www.lemonsqueezy.com'],['linktree','https://linktr.ee'],['bandcamp','https://bandcamp.com']
].map(([id,url])=>({id,url,status:'unconnected' as const,publicationMode:'manual-review' as const}));
export interface ExternalListingReview {
 productId: string;
 channelId: string;
 rightsApproved: boolean;
 providerPolicyApproved: boolean;
 accountVerified: boolean;
 listingReviewed: boolean;
}
export function eligibleForManualListing(review: ExternalListingReview): boolean {
 return Boolean(review.productId.trim()) && digitalSalesChannels.some(channel=>channel.id===review.channelId) && review.rightsApproved===true && review.providerPolicyApproved===true && review.accountVerified===true && review.listingReviewed===true;
}
