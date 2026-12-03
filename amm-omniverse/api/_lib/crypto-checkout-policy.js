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

// Candidate catalog only. Registration never implies merchant onboarding or provider approval.
export const CRYPTO_SERVICES=Object.freeze(["crypto-pay","crypto-invoice","crypto-qr","stablecoin-gateway","crypto-to-fiat","merchant-api","crypto-pos","payment-links","global-commerce","creator-pay","royalty-engine","crypto-accounting","tax-center","wallet-connect","subscription-pay","quantum-receipt","settlement-guardian","fraud-shield","payment-assistant","treasury"]);
export const CRYPTO_BUSINESSES=Object.freeze(["tryamm-websites","all-american-marketplace","aniyah-64-track-studio","holo-live","kingdom-press","all-american-records","numerica","ai-pass","quantum-manufacturing","quantum-housing","streetverse","external-merchants","sculptify","lateasia-beauty-house","jacobie-visions","stubbs-mobility","ai-cafe","isaiah-ai-tv"]);
export function cryptoIntegrationCatalog(){return {services:CRYPTO_SERVICES.map(id=>({id,status:'planned',live:false})),businesses:CRYPTO_BUSINESSES.map(id=>({id,status:'onboarding-required',live:false})),canMoveRealMoney:false};}
