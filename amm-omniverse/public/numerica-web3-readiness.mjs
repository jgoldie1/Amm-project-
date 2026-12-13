// Advisory only: never signs transactions, accepts funds, or authorizes checkout.
import {assessMarket} from './numerica-globalization.mjs';
export const gates=Object.freeze(["providerAgreement","marketAndLegalReview","walletSecurityReview","approvedAssetNetwork","signedEventVerification","chainFinalityPolicy","replayProtection","refundPolicy","ledgerReconciliation","fraudAndSanctionsReview","emergencyPauseReview"]);
export function assessWeb3({market,method,evidence={},marketEvidence={}}){
 const country=assessMarket(market,marketEvidence);
 if(!["stablecoin-checkout","wallet-ownership-proof","bank-card","mobile-money"].includes(method))throw Error("Unsupported method");
 const missing=gates.filter(k=>!Object.hasOwn(evidence??{},k)||evidence[k]!==true);
 return {market,method,marketReviewMissing:country.missing,missing,status:missing.length||country.missing.length?"blocked":"eligible-for-human-review",advisoryOnly:true,verified:false,paymentEnabled:false,custodyEnabled:false,transferAuthorized:false,tokenIssuanceAuthorized:false};
}
export function stablecoinEstimate({usdCents,usdPerTokenNumerator,usdPerTokenDenominator,decimals,observedAt,expiresAt,now,source}){
 const integer=(x,min,max)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
 const iso=x=>typeof x==="string"&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(x)&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString()===x;
 if(!integer(usdCents,1,100000000)||!integer(usdPerTokenNumerator,1,1000000000)||!integer(usdPerTokenDenominator,1,1000000000)||!integer(decimals,0,18))throw Error("Invalid quote input");
 if(![observedAt,expiresAt,now].every(iso)||Date.parse(observedAt)>Date.parse(now)||Date.parse(expiresAt)<=Date.parse(now)||Date.parse(expiresAt)-Date.parse(observedAt)>900000)throw Error("Stale or invalid quote");
 if(typeof source!=="string"||!source.trim()||source.length>200)throw Error("Quote provenance required");
 const n=BigInt(usdCents)*BigInt(usdPerTokenDenominator)*10n**BigInt(decimals),d=100n*BigInt(usdPerTokenNumerator);
 return {baseUnits:((n+d-1n)/d).toString(),decimals,source,expiresAt,estimateOnly:true,rateVerified:false,feesIncluded:false,checkoutAuthorized:false};
}
