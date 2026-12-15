import {reviewIndustrySale} from './QuantumIndustrySalesReview.mjs';
import {prepareHumanSupportRequest} from './QuantumHumanAccessIntake.mjs';
// Advisory lifecycle assessment only. Self-reported checks are not proof of payment or delivery.
const steps=Object.freeze(['owner-consent','qualified-lead','scope-reviewed','agreement-reviewed','payment-evidence-reviewed','delivery-reviewed','customer-acceptance-reviewed','subscription-reviewed','support-reviewed']);
export const CUSTOMER_REVIEW_STEPS=steps;
export function reviewCustomerLifecycle({sale,checks={},support}={}){
 if(!checks||typeof checks!=='object'||Array.isArray(checks)||Object.keys(checks).some(k=>!steps.includes(k)||typeof checks[k]!=='boolean'))throw Error('Invalid lifecycle checks');
 const sales=reviewIndustrySale(sale);
 const missing=steps.filter(k=>!Object.hasOwn(checks,k)||checks[k]!==true||(k==='qualified-lead'&&sales.qualification.missing.length>0));
 const next=missing[0]??'independent-verification-required';
 return Object.freeze({sale:sales,missing:Object.freeze(missing),next, support:support===undefined?null:prepareHumanSupportRequest(support),paymentVerified:false,customerActivated:false,deliveryVerified:false,subscriptionAuthorized:false,outreachAuthorized:false});
}
