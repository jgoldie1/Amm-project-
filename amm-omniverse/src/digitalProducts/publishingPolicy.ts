// Pure publishing policy; server must independently authenticate reviewers and verify evidence.
export type ProductChannel = 'marketplace' | 'omnicare' | 'kingdom-press' | 'university' | 'beautyverse' | 'stubbs-mobility' | 'faithverse' | 'streetverse' | 'isaiah-tv';
export interface DigitalProduct {
  id: string;
  title: string;
  source: 'plr.me' | 'original' | 'other';
  licenseEvidence: string;
  rightsVerified: boolean;
  commercialUse: boolean;
  permittedChannels: readonly ProductChannel[];
  grantsResaleRights: boolean;
  healthRelated: boolean;
  healthReviewApproved: boolean;
  editorialApproved: boolean;
  priceCents: number;
}
export function publishingBlockers(product: DigitalProduct, channel: ProductChannel): string[] {
  const errors: string[] = [];
  if (!product.id.trim() || !product.title.trim()) errors.push('Missing product identity');
  if (!product.licenseEvidence.trim() || product.rightsVerified !== true) errors.push('Rights evidence not verified');
  if (product.commercialUse !== true) errors.push('Commercial use not approved');
  if (!product.permittedChannels.includes(channel)) errors.push('Channel not approved');
  if (product.source === 'plr.me' && product.grantsResaleRights !== false) errors.push('PLR resale rights cannot be transferred');
  if (product.healthRelated !== false && product.healthReviewApproved !== true) errors.push('Health review required');
  if (product.editorialApproved !== true) errors.push('Editorial review required');
  if (!Number.isSafeInteger(product.priceCents) || product.priceCents < 0) errors.push('Invalid price');
  return errors;
}
export function canPublish(product: DigitalProduct, channel: ProductChannel): boolean {
  return publishingBlockers(product, channel).length === 0;
}
