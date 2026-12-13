import { digitalSalesChannels, eligibleForManualListing } from './externalSalesChannels.ts';
import type { ExternalListingReview } from './externalSalesChannels.ts';
import { publishingBlockers } from './publishingPolicy.ts';
import type { DigitalProduct } from './publishingPolicy.ts';

export interface ListingDraft {
  productId: string;
  channelId: string;
  title: string;
  description: string;
  priceCents: number;
  currency: 'USD';
  destination: string;
  status: 'draft';
}
export function buildListingDraft(product: DigitalProduct, review: ExternalListingReview, description: string): ListingDraft {
  if (product.id !== review.productId) throw new Error('Review product mismatch');
  if (publishingBlockers(product, 'marketplace').length) throw new Error('Publishing policy blocked');
  if (!eligibleForManualListing(review)) throw new Error('External listing review blocked');
  const channel = digitalSalesChannels.find(c => c.id === review.channelId);
  if (!channel || !description.trim()) throw new Error('Missing destination or description');
  return {productId:product.id,channelId:channel.id,title:product.title.trim(),description:description.trim(),priceCents:product.priceCents,currency:'USD',destination:channel.url,status:'draft'};
}
