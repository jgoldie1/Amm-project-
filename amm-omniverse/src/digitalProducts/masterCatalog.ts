import type { DigitalProduct } from './publishingPolicy.ts';
import { publishingBlockers } from './publishingPolicy.ts';
import type { RightsRecord, IntellectualPropertyCategory } from './intellectualPropertyDistribution.ts';
import { hasReviewedRights, distributionCandidates } from './intellectualPropertyDistribution.ts';

export interface CatalogEntry {
 product: DigitalProduct;
 category: IntellectualPropertyCategory;
 rights: RightsRecord | null;
 assetRef: string;
}
export function catalogReadiness(entry: CatalogEntry) {
 const blockers = publishingBlockers(entry.product,'marketplace');
 if (!entry.assetRef.trim()) blockers.push('Missing product asset');
 if (!entry.rights || !hasReviewedRights(entry.rights,entry.product.id)) blockers.push('Current rights review required');
 const destinations = distributionCandidates(entry.category);
 if (!destinations.length) blockers.push('Unknown distribution category');
 return {productId:entry.product.id,readyForReview:blockers.length===0,blockers,candidateDestinations:[...destinations]};
}
// Pure catalog validation only; persistence and authorization belong to the server.
export function indexCatalog(entries: readonly CatalogEntry[]): ReadonlyMap<string,CatalogEntry> {
 const result = new Map<string,CatalogEntry>();
 for(const entry of entries) {
  const id=entry.product.id;
  if(!id.trim() || result.has(id)) throw new Error('Missing or duplicate product identity');
  result.set(id,entry);
 }
 return result;
}
