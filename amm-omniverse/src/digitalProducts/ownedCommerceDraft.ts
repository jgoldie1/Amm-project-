import { buildRightsReviewedDraft } from './rightsReviewedListing.ts';
import { commerceDraftFields } from './commerceDraftAdapter.ts';
import type { DigitalProduct } from './publishingPolicy.ts';
import type { RightsRecord } from './intellectualPropertyDistribution.ts';
import type { ExternalListingReview } from './externalSalesChannels.ts';
export interface TrustedDraftContext {
 authenticatedUserId:string;
 assetOwnerUserId:string;
 product:DigitalProduct;
 rights:RightsRecord;
 review:ExternalListingReview;
}
// Internal server boundary only. All context must be loaded by authenticated
// server code from trusted storage, not deserialized from a client request.
export function prepareOwnedCommerceDraft(context:TrustedDraftContext,description:string) {
 const {authenticatedUserId,assetOwnerUserId,product,rights,review}=context;
 if(!authenticatedUserId.trim() || authenticatedUserId!==assetOwnerUserId) throw new Error('Seller ownership required');
 const draft=buildRightsReviewedDraft(product,review,rights,description);
 return {...commerceDraftFields(draft),seller_user_id:authenticatedUserId};
}
