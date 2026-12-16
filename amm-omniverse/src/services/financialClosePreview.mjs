// Pure sandbox accounting model; never accepts customer principal as distributable revenue.
const accounts=Object.freeze({feeRevenue:'business-fee-revenue',providerExpense:'provider-expense',refundExpense:'refund-expense',operatingExpense:'operating-expense',taxReserve:'tax-reserve',businessCash:'business-cash',founderPayable:'founder-payable',beneficiaryPayable:'beneficiary-payable',familyPayable:'family-responsibility-payable'})
const requiredEvidence=Object.freeze(['providerAgreement','settlementReconciled','customerFundsSeparated','taxReviewComplete','taxObligationsSatisfied','reservesFunded','ownershipAgreement','guardianReview','familyContributionAuthorized','independentReview','serverAuthorization'])
export function previewFinancialClose(input){
 if(!input || !/^[A-Z]{3}$/.test(input.currency)||!['domestic-before-transition','domestic-after-transition','cross-border','studio'].includes(input.enterprise))throw new Error('Invalid enterprise or currency')
 const {earnedFees,providerCosts,refunds,operatingCosts,taxesAndReserves}=input
 const values=[earnedFees,providerCosts,refunds,operatingCosts,taxesAndReserves]
 if(values.some(v=>!Number.isSafeInteger(v)||v<0||v>1e12))throw new Error('Invalid minor units')
 const obligations=values.slice(1).reduce((a,b)=>a+b,0),net=Math.max(0,earnedFees-obligations)
 let founder=0,beneficiary=net,family=0
 if(input.enterprise==='cross-border'||input.enterprise==='domestic-before-transition'){founder=Math.floor(net/2);beneficiary=net-founder}
 if(input.enterprise==='cross-border'){family=Math.floor(beneficiary/10);beneficiary-=family}
 if(input.enterprise==='studio'){founder=Math.floor(net*15/100);beneficiary=net-founder}
 const entries=[]
 const post=(debit,credit,amount)=>{if(amount>0)entries.push(Object.freeze({debit,credit,amount,currency:input.currency}))}
 post(accounts.businessCash,accounts.feeRevenue,earnedFees)
 post(accounts.providerExpense,accounts.businessCash,providerCosts)
 post(accounts.refundExpense,accounts.businessCash,refunds)
 post(accounts.operatingExpense,accounts.businessCash,operatingCosts)
 // Reserve transfer is a separate asset bucket, not proof of tax payment.
 post(accounts.taxReserve,accounts.businessCash,taxesAndReserves)
 const missing=requiredEvidence.filter(key=>input.evidence?.[key]!==true)
 // Evidence flags are untrusted preview inputs, never authenticated attestations.
 const evidenceVerified=false
 const proposedDistributions=Object.freeze([{account:accounts.founderPayable,amount:founder},{account:accounts.beneficiaryPayable,amount:beneficiary},{account:accounts.familyPayable,amount:family}].filter(x=>x.amount>0).map(Object.freeze))
 if(obligations>earnedFees)missing.push('uncoveredObligations')
 return Object.freeze({currency:input.currency,enterprise:input.enterprise,entries:Object.freeze(entries),distributable:net,founder,beneficiary,family,uncovered:Math.max(0,obligations-earnedFees),missing:Object.freeze(missing),proposedDistributions,evidenceVerified,status:'simulation-only',payoutAuthorized:false,taxesPaid:false,customerPrincipalExcluded:true})
}
