import type { CatalogEntry } from './masterCatalog.ts';
import { catalogReadiness } from './masterCatalog.ts';
export interface ProductPassport {
 readonly schemaVersion: 1;
 readonly productId: string;
 readonly category: CatalogEntry['category'];
 readonly title: string;
 readonly source: CatalogEntry['product']['source'];
 readonly candidateDestinations: readonly string[];
 readonly reviewStatus: 'eligible-for-review' | 'blocked';
}
// Public-safe metadata only; never expose private asset or license evidence references.
export function createProductPassport(entry: CatalogEntry): ProductPassport {
 const readiness=catalogReadiness(entry);
 if (!entry.product.id.trim()) throw new Error('Missing product identity');
 return {schemaVersion:1,productId:entry.product.id,category:entry.category,title:entry.product.title.trim(),source:entry.product.source,candidateDestinations:readiness.candidateDestinations,reviewStatus:readiness.readyForReview?'eligible-for-review':'blocked'};
}
