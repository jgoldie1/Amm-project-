// Internal review only; not legal advice or authorization.
export function reviewForexOffer({mode,claims=[],legalReview=false,registrationVerified=false,brokerVerified=false,securityVerified=false,disclosuresVerified=false,advertisingReview=false}={}){
 if(!['education','simulation','signals','execution','managed','referral','pool','dealer'].includes(mode)||!Array.isArray(claims)||claims.some(x=>typeof x!=='string'))throw Error('Invalid offer');
 const regulatedReview=['signals','execution','managed','referral','pool','dealer'].includes(mode);
 const missing=[];
 if(!legalReview)missing.push('legal-classification');
 if(regulatedReview&&!registrationVerified)missing.push('registration-or-applicable-exemption-evidence');
 if(['execution','managed','referral','dealer'].includes(mode)&&!brokerVerified)missing.push('broker-authorization');
 if(!securityVerified)missing.push('security');
 if(!disclosuresVerified)missing.push('disclosures');
 if(!advertisingReview)missing.push('advertising-review');
 const flagged=claims.filter(x=>/guaranteed profit|risk.free|cftc.approved|nfa.approved|guaranteed return|certified profitability/i.test(x));
 return Object.freeze({mode,regulatedReview,missing,flagged,reviewOnly:true,publicationAuthorized:false,billingAuthorized:false,liveTradingAuthorized:false,custodyAuthorized:false});
}
