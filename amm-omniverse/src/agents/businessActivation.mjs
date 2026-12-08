// TRYAMM business activation policy: planning only, never provider enrollment or authorization.
export const departments=Object.freeze([
 ['1','Website sales and digital products'],['2','AI workforce marketplace'],['3','StreetVerse and gaming'],['4','NuMerica and HoloFon'],['5','Customer support'],['6','HoloLab and technology'],['7','Billing and payments'],['0','Human receptionist']
].map(([extension,name])=>Object.freeze({extension,name})));
export const gates=Object.freeze(['legalDetails','duns','office','phone','forwarding','stripe','paymentTest','refundTest','deliveryTest','contactReview']);
export function businessActivationDraft(input={}){
 if(!input||typeof input!=='object'||Array.isArray(input))throw Error('Invalid configuration');
 const prefix=input.preferredPrefix??'888';
 if(!['800','833','844','855','866','877','888'].includes(prefix))throw Error('Invalid toll-free prefix');
 const phone=String(input.phone??'').replace(/[ ()-]/g,'');
 if(phone&&!/^(?:\+1|1)?8(?:00|33|44|55|66|77|88)\d{7}$/.test(phone))throw Error('Invalid toll-free phone');
 const checks=Object.fromEntries(gates.map(g=>[g,input.checks?.[g]===true]));
 return {business:'TRYAMM LLC',preferredPrefix:prefix,phoneDraft:phone,departments,checks,reportedComplete:Object.values(checks).filter(Boolean).length,total:gates.length,providers:{office:'Opus',telephony:'Opus-first',telephonyAlternative:'Grasshopper only if needed',payments:'Stripe'},status:'owner-planning-draft',phoneVerified:false,forwardingActive:false,aiCallingActive:false,checkoutActive:false,productionAuthorized:false,requiresIndependentVerification:true};
}
