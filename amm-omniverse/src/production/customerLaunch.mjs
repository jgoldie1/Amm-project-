export const packages=Object.freeze({preview:49900,experience:125000,digitalTwin:250000,businessPass:14900});
export const flagshipIds=Object.freeze(['jacobie-visions','sculptify-ltd','lateasia-beauty-house']);
export function quote(packageId,{complimentary=false}={}) {
 if(!Object.hasOwn(packages,packageId)) throw new Error('Unknown package');
 return {packageId,amountCents:complimentary?0:packages[packageId],recurring:packageId==='businessPass',thirdPartyCostsExcluded:true,quoteOnly:true};
}
export const launchChecks=['demoVerified','scopeAgreed','deliveryCapacityVerified','paymentVerified','customerConsent','supportReady'];
export function canAcceptPaidOrder(evidence={}) {return launchChecks.every(k=>Object.hasOwn(evidence,k)&&evidence[k]===true);}
