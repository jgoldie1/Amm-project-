// AI PASS integration preview. No real cases, priority entitlements, calls or charges.
export const AI_PASS_PLANS=Object.freeze({basic:{cents:0},day:{cents:499},vip:{cents:999},family:{cents:1999},partnerStarter:{cents:7900},partnerProfessional:{cents:19900},partnerEnterprise:{cents:49900}})
export const FOUNDING_PILOT=Object.freeze({businessLimit:25,trialDays:90,approvalRequired:true})
export function humanAccessDraft(input){
 if(!['live-agent','callback','appointment'].includes(input?.channel))throw Error('Invalid support channel')
 if(!['basic','day','vip','family'].includes(input.plan))throw Error('Invalid membership plan')
 if(!['website-sales','customer-support','supplier-support','logistics-support'].includes(input.department))throw Error('Invalid department')
 return {channel:input.channel,department:input.department,plan:input.plan,route:'human-review',status:'draft-not-submitted',partnerAuthorizationVerified:false,priorityGranted:false,callbackBooked:false,caseCreated:false,accessibilityReviewRequested:input.accessibilityRequested===true,chargeAuthorized:false}
}
export function partnerDraft(input){
 if(typeof input?.businessReference!=='string'||!input.businessReference.trim()||input.businessReference.length>120)throw Error('Invalid business reference')
 return {businessReference:input.businessReference.trim(),status:'draft-not-submitted',pilot:FOUNDING_PILOT,partnerApproved:false,priorityEnabled:false,chargeAuthorized:false}
}
