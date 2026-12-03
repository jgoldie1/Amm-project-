'use strict';
// Quote-only fee policy. No debit, transfer, payout, mint or settlement capability.
const POLICY_VERSION='omnicash-sandbox-v2';
const RATES=Object.freeze({domestic_merchant:50,international_transfer:100,currency_conversion:25,business_invoice:100,marketplace:200,digital_asset:250,enterprise_api:25,internal_verification:0,education:0,crypto_checkout:50,crypto_merchant:100,crypto_invoice:75,crypto_enterprise_api:25,crypto_international:100,crypto_test:0});
function quotePlatformFee({amountMinor,category,currency,existingAgreement=false}={}){
 if(!Number.isSafeInteger(amountMinor)||amountMinor<0)throw new Error('Invalid minor-unit amount');
 if(typeof currency!=='string'||!(/^[A-Z]{3}$/.test(currency)))throw new Error('Invalid currency');
 if(!Object.hasOwn(RATES,category))throw new Error('Unknown transaction category');
 if(typeof existingAgreement!=='boolean')throw new Error('Invalid agreement flag');
 const bps=existingAgreement?0:RATES[category];
 const calculated=(BigInt(amountMinor)*BigInt(bps)+5000n)/10000n;
 const feeMinor=Number(calculated);
 return Object.freeze({policyVersion:POLICY_VERSION,category,currency,amountMinor,feeMinor,netMinor:amountMinor-feeMinor,bps,existingAgreement,mode:'simulation',canMoveRealMoney:false,providerFeesIncluded:false});
}
module.exports={POLICY_VERSION,RATES,quotePlatformFee};
