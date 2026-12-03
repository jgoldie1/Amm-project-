import { buildListingDraft } from './listingBuilder.ts';
import type { ListingDraft } from './listingBuilder.ts';
import { hasReviewedRights } from './intellectualPropertyDistribution.ts';
import type { RightsRecord } from './intellectualPropertyDistribution.ts';
import type { DigitalProduct } from './publishingPolicy.ts';
import type { ExternalListingReview } from './externalSalesChannels.ts';

// Server callers must load current rights from trusted storage, never from request flags.
export function buildRightsReviewedDraft(product: DigitalProduct, review: ExternalListingReview, rights: RightsRecord, description: string): ListingDraft {
  if (!hasReviewedRights(rights, product.id)) throw new Error('Current rights review required');
  return buildListingDraft(product, review, description);
}
