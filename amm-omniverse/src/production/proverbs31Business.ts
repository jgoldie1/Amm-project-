import { proverbsCities } from './proverbs31Cities'
export const businessJourney = {
  locations: proverbsCities.locations,
  integrations: ['beauty-house-website','streetverse-chicago','streetverse-tampa','salon-management','appointments','product-shopping','holoreel','isaiah-ai-tv','omnibox','business-factory'],
  milestones: ['business-plan','funding-review','ownership','staffing','booking','retail','marketing','expansion','profit-review'],
  mode:'simulation', realPaymentsEnabled:false
} as const
export function annualScenario(input:{locations:number;clientsPerDay:number;daysPerYear:number;averageTicketCents:number;retailRevenueCents:number;annualCostsCents:number}) {
  for(const value of Object.values(input)) if(!Number.isSafeInteger(value)||value<0) throw new Error('Invalid scenario input')
  const revenue=input.locations*input.clientsPerDay*input.daysPerYear*input.averageTicketCents+input.retailRevenueCents
  if(!Number.isSafeInteger(revenue)) throw new Error('Scenario overflow')
  return {revenueCents:revenue, operatingProfitCents:revenue-input.annualCostsCents,millionRevenue:revenue>=100000000,simulated:true}
}
