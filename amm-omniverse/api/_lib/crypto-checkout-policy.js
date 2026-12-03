// Readiness only: no wallet custody, transfer, or settlement authority.
export function cryptoCheckoutReadiness(env=process.env){
 const requirements={
  merchantApproval:env.TRYAMM_STRIPE_CRYPTO_APPROVED==='true',
  liveCharging:env.TRYAMM_LIVE_CHARGING_ENABLED==='true',
  sellerTransfers:env.TRYAMM_SELLER_TRANSFERS_VERIFIED==='true',
  reconciliation:env.TRYAMM_RECONCILIATION_VERIFIED==='true',
  cryptoSettlementVerified:env.TRYAMM_CRYPTO_SETTLEMENT_VERIFIED==='true',
  stripeConfigured:Boolean(env.STRIPE_SECRET_KEY),
  webhookConfigured:Boolean(env.STRIPE_WEBHOOK_SECRET),
 };
 return {provider:'stripe',settlementCurrency:'USD',readyForReview:Object.values(requirements).every(Boolean),requirements,liveCryptoEnabled:false,canMoveRealMoney:false};
}
