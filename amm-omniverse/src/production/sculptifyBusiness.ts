export const sculptifyBusiness = {
 id:'sculptify-ltd', city:'San Diego', brand:{palette:['purple','gold','black'],logo:'original California poppy-inspired flower',references:['SculptifyLTD Luxury Wellness Platform.png','SculptifyLTD: Cyberpunk Wellness Empire.png']},
 modules:['website','mobile-app','booking','wellness-services','academy','staffing','store','streetverse','holoreel','business-factory'],
 releaseChecks:['brandApproval','mobileRoutes','bookingDelivery','serviceAuthorization','checkoutVerified','privacy','accessibility'],
 realCheckoutEnabled:false
} as const
export function sculptifyReady(evidence:Partial<Record<typeof sculptifyBusiness.releaseChecks[number],boolean>>) {
 return sculptifyBusiness.releaseChecks.every(key=>evidence[key]===true)
}
