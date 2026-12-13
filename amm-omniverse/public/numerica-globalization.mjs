// Market planning metadata only. No live country approvals or foreign-exchange service.
export const profiles=Object.freeze([
  {
    "market": "US",
    "locale": "en-US",
    "currency": "USD",
    "minorDigits": 2,
    "timeZone": "America/Chicago",
    "region": "North America"
  },
  {
    "market": "CA",
    "locale": "en-CA",
    "currency": "CAD",
    "minorDigits": 2,
    "timeZone": "America/Toronto",
    "region": "North America"
  },
  {
    "market": "MX",
    "locale": "es-MX",
    "currency": "MXN",
    "minorDigits": 2,
    "timeZone": "America/Mexico_City",
    "region": "Latin America"
  },
  {
    "market": "GB",
    "locale": "en-GB",
    "currency": "GBP",
    "minorDigits": 2,
    "timeZone": "Europe/London",
    "region": "Europe"
  },
  {
    "market": "DE",
    "locale": "de-DE",
    "currency": "EUR",
    "minorDigits": 2,
    "timeZone": "Europe/Berlin",
    "region": "Europe"
  },
  {
    "market": "CN",
    "locale": "zh-CN",
    "currency": "CNY",
    "minorDigits": 2,
    "timeZone": "Asia/Shanghai",
    "region": "East Asia"
  },
  {
    "market": "JP",
    "locale": "ja-JP",
    "currency": "JPY",
    "minorDigits": 0,
    "timeZone": "Asia/Tokyo",
    "region": "East Asia"
  },
  {
    "market": "ZA",
    "locale": "en-ZA",
    "currency": "ZAR",
    "minorDigits": 2,
    "timeZone": "Africa/Johannesburg",
    "region": "Africa"
  },
  {
    "market": "KE",
    "locale": "en-KE",
    "currency": "KES",
    "minorDigits": 2,
    "timeZone": "Africa/Nairobi",
    "region": "Africa"
  },
  {
    "market": "AE",
    "locale": "ar-AE",
    "currency": "AED",
    "minorDigits": 2,
    "timeZone": "Asia/Dubai",
    "region": "Middle East"
  }
].map(Object.freeze));
export const REQUIRED_MARKET_REVIEW=Object.freeze(["domesticReleaseReviewed","localBusinessRulesReviewed","taxAndCustomsReviewed","consumerTermsReviewed","privacyAndDataTransfersReviewed","languageAndAccessibilityReviewed","supplierAndDeliveryReviewed","paymentProviderReviewed","returnsAndSupportReviewed","securityAndRegressionReviewed"]);
const validIso=v=>typeof v==="string"&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString()===v;
export function marketProfile(market){const p=profiles.find(p=>p.market===market);if(!p)throw Error("Unsupported planning market");return p}
export function assessMarket(market,evidence={}){
 const p=marketProfile(market);
 const missing=REQUIRED_MARKET_REVIEW.filter(k=>!Object.hasOwn(evidence??{},k)||evidence[k]!==true);
 return {market:p.market,locale:p.locale,currency:p.currency,status:missing.length?"blocked":"eligible-for-human-review",missing,advisoryOnly:true,verified:false,marketActivated:false,paymentEnabled:false,shippingEnabled:false,customerDataTransferAuthorized:false};
}
export function quoteCurrency({usdCents,market,rate,nowIso}){
 const p=marketProfile(market);
 if(!Number.isSafeInteger(usdCents)||usdCents<0||usdCents>100000000)throw Error("Invalid USD amount");
 if(!validIso(nowIso)||!validIso(rate?.observedAt)||!validIso(rate?.expiresAt)||Date.parse(rate.observedAt)>Date.parse(nowIso)||Date.parse(rate.expiresAt)<=Date.parse(nowIso)||Date.parse(rate.expiresAt)-Date.parse(rate.observedAt)>86400000)throw Error("Invalid or stale rate");
 if(rate.base!=="USD"||rate.target!==p.currency||typeof rate.source!=="string"||!rate.source.trim()||rate.source.length>200)throw Error("Invalid rate metadata");
 if(!Number.isSafeInteger(rate.numerator)||rate.numerator<1||rate.numerator>1000000000||!Number.isSafeInteger(rate.denominator)||rate.denominator<1||rate.denominator>1000000000)throw Error("Invalid rate fraction");
 if(p.currency==="USD"&&rate.numerator!==rate.denominator)throw Error("USD identity rate required");
 const numerator=BigInt(usdCents)*BigInt(rate.numerator)*10n**BigInt(p.minorDigits);
 const denominator=100n*BigInt(rate.denominator);
 const targetMinor=(numerator+denominator/2n)/denominator;
 if(targetMinor>BigInt(Number.MAX_SAFE_INTEGER))throw Error("Converted amount too large");
 return {market:p.market,currency:p.currency,minorDigits:p.minorDigits,targetMinor:Number(targetMinor),rateSource:rate.source,rateExpiresAt:rate.expiresAt,estimateOnly:true,rateIndependentlyVerified:false,taxesIncluded:false,checkoutAuthorized:false};
}
