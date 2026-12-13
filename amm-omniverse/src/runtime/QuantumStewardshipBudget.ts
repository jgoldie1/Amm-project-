// Planning only: use operator-supplied company revenue AFTER merchant/creator/scout shares.
// No actual financial records, fund movements, donations or tax calculation.
export function reviewStewardshipBudget(input:{companyRevenueMinor:number;operatingCostMinor:number;taxAndRefundReserveMinor:number;communityBudgetMinor:number}){
 if(!input)throw Error('Budget required')
 const {companyRevenueMinor,operatingCostMinor,taxAndRefundReserveMinor,communityBudgetMinor}=input
 if(![companyRevenueMinor,operatingCostMinor,taxAndRefundReserveMinor,communityBudgetMinor].every(n=>Number.isSafeInteger(n)&&n>=0&&n<=100000000000))throw Error('Enter nonnegative integer cents within budget limits')
 const beforeCommunityMinor=companyRevenueMinor-operatingCostMinor-taxAndRefundReserveMinor
 const availableMinor=Math.max(0,beforeCommunityMinor)
 const affordable=communityBudgetMinor<=availableMinor&&beforeCommunityMinor>=0
 return {companyRevenueMinor,operatingCostMinor,taxAndRefundReserveMinor,communityBudgetMinor,beforeCommunityMinor,availableMinor,remainingMinor:beforeCommunityMinor-communityBudgetMinor,affordable,status:affordable?'REVIEW_DRAFT':'REVISE_BUDGET',sourceVerified:false,profitCertified:false,transferAuthorized:false,donationAuthorized:false,creatorSplitChanged:false}
}
