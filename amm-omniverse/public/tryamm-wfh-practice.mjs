// Local training workspace only. No dialing, recordings, hiring, payroll or live customer records.
export const departments=Object.freeze(['website-sales','customer-support','supplier-support','logistics-support'])
export const availability=Object.freeze(['offline','available','busy','break'])
export function routePractice(input){
 if(!departments.includes(input.department))throw Error('Unknown department')
 if(!['inbound','outbound'].includes(input.direction))throw Error('Unknown direction')
 if(input.direction==='outbound')return {route:'human-compliance-review',reason:'Outbound calling disabled in training',callAuthorized:false}
 if(input.humanRequested===true||input.sensitive===true||input.complaint===true)return {route:'human-handoff',callAuthorized:false}
 return {route:'ai-receptionist-practice',department:input.department,callAuthorized:false}
}
export function practiceSummary(input){
 if(!['information','appointment-request','human-handoff','unresolved','do-not-contact'].includes(input.outcome))throw Error('Unknown outcome')
 return {outcome:input.outcome,followUpRecommended:input.outcome==='appointment-request',suppressionReview:input.outcome==='do-not-contact',recorded:false,customerContacted:false,appointmentBooked:false,payableCents:0}
}
export function shiftPreview(state){
 if(!availability.includes(state))throw Error('Unknown availability')
 return {state,trainingOnly:true,employmentVerified:false,payrollAuthorized:false}
}
