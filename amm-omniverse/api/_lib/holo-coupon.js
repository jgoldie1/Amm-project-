const CODE = /^[A-Z0-9][A-Z0-9-]{2,31}$/;
const CAMPAIGN_ID = /^[a-z0-9][a-z0-9-]{2,63}$/;

export function quoteHoloCoupon(product, code, config = process.env.TRYAMM_HOLO_COUPON, now = Date.now()) {
  if (typeof code !== 'string' || code.length > 64 || !CODE.test(code.trim().toUpperCase())) return null;
  let campaigns;
  try {
    campaigns = JSON.parse(config || '[]');
  } catch {
    return null;
  }

  if (!Array.isArray(campaigns)) return null;
  const matches = campaigns.filter(campaign => campaign?.code === code.trim().toUpperCase() && campaign.productId === product?.id);
  if (matches.length !== 1) return null;
  const [campaign] = matches;

  if (!campaign || typeof campaign.id !== 'string' || !CAMPAIGN_ID.test(campaign.id) ||
      !['catalog', 'service'].includes(product?.kind) || product.qty !== 1 ||
      !Number.isSafeInteger(campaign.discountCents) || campaign.discountCents <= 0 ||
      !Number.isSafeInteger(product.unitAmount) || product.unitAmount - campaign.discountCents < 50) return null;

  const expiresAt = Date.parse(campaign.expiresAt);
  if (!Number.isFinite(expiresAt) || expiresAt <= now) return null;
  return {
    campaignId: campaign.id,
    productId: product.id,
    discountCents: campaign.discountCents,
    totalCents: product.unitAmount - campaign.discountCents,
  };
}
