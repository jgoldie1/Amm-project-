// Advisory-only supplier comparison. Never authorize purchases or transmit customer data.
import {sourcingReview} from './tryamm-sourcing-review.mjs'
import {marginScenario} from './tryamm-supply-margin.mjs'
const integer=(v,min,max,name)=>{if(!Number.isSafeInteger(v)||v<min||v>max)throw Error('Invalid '+name);return v}
const text=(v,name)=>{if(typeof v!=='string'||!v.trim()||v.length>120)throw Error('Invalid '+name);return v}
const time=(v,name)=>{if(typeof v!=='string'||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(v)||!Number.isFinite(Date.parse(v))||new Date(v).toISOString().replace('.000Z','Z')!==v)throw Error('Invalid '+name);return Date.parse(v)}
export function reviewSupplierQuote(q,context){
 const id=text(q.id,'quote id'),supplier=text(q.supplier,'supplier')
 if(!['referral','dropship'].includes(q.mode)||q.currency!=='USD')throw Error('Unsupported mode or currency')
 const units=integer(context.units,1,1000,'units')
 const now=time(context.asOf,'review time'),issued=time(q.issuedAt,'issue time'),expires=time(q.expiresAt,'expiry')
 const missing=sourcingReview(q.evidence).missing
 const blockers=[...missing.map(x=>'sourcing:'+x)]
 for(const key of ['directShipTerms','stockReviewed','deliveryTerms','returnTerms','warrantyTerms','privacyTerms','paymentTerms','resaleTerms'])if(q[key]!==true)blockers.push(key)
 if(issued>now||expires<=now||expires<=issued)blockers.push('quote-not-current')
 if(integer(q.availableUnits,0,100000,'available units')<units)blockers.push('insufficient-stock')
 const landed=integer(q.unitLandedCents,0,100000000,'landed cost')
 const unitOps=integer(q.unitOpsCents,0,100000000,'operations cost')
 const reserve=integer(context.reserveCents,0,100000000,'cash reserve')
 const cash=integer(context.clearedAvailableCents,0,100000000,'cleared cash')
 const credit=integer(q.approvedSupplierCreditCents,0,100000000,'supplier credit')
 const fee=integer(context.feeBps,0,9999,'fee')
 const floor=integer(context.marginBps,0,9999,'margin')
 const price=integer(context.salePriceCents,1,100000000,'sale price')
 const commission=integer(q.commissionCents,0,100000000,'referral commission')
 // Credit applies only against this supplier invoice, never reserves or operating costs.
 const supplierPayable=q.mode==='dropship'?landed*units:0
 const appliedCredit=q.mode==='dropship'&&q.creditTermsReviewed===true?Math.min(credit,supplierPayable):0
 const model=q.mode==='dropship'?marginScenario({units,sellableUnits:units,salePriceCents:price,landedCostCents:supplierPayable,fulfillmentCents:unitOps,feeBps:fee,marginBps:floor}):null
 const fees=model?model.totalCostCents-supplierPayable-unitOps*units:0
 const requiredCash=supplierPayable-appliedCredit+unitOps*units+reserve+fees
 const gap=Math.max(0,requiredCash-cash)
 if(gap>0)blockers.push('funding-gap')
 const contribution=model?model.contributionCents:(commission-unitOps)*units
 if(model?!model.marginTargetMet:contribution<=0)blockers.push('margin-target-not-met')
 if(q.mode==='referral'&&q.supplierInvoicesCustomer!==true)blockers.push('supplier-direct-invoicing-unconfirmed')
 if(q.mode==='referral'&&q.referralAgreement!==true)blockers.push('referral-agreement-unconfirmed')
 return {id,supplier,mode:q.mode,units,requiredCashCents:requiredCash,fundingGapCents:gap,appliedSupplierCreditCents:appliedCredit,estimatedContributionCents:contribution,blockers,eligibleForHumanReview:blockers.length===0,advisoryOnly:true,verified:false,purchaseAuthorized:false,orderDispatched:false}
}
export function compareSupplierQuotes(quotes,context){
 if(!Array.isArray(quotes)||quotes.length>50)throw Error('Invalid quote list')
 const results=quotes.map(q=>reviewSupplierQuote(q,context))
 if(new Set(results.map(q=>q.id)).size!==results.length)throw Error('Duplicate quote id')
 return results.sort((a,b)=>Number(b.eligibleForHumanReview)-Number(a.eligibleForHumanReview)||a.fundingGapCents-b.fundingGapCents||b.estimatedContributionCents-a.estimatedContributionCents||a.id.localeCompare(b.id))
}
