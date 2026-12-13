import {qualifyLead,proposalDraft} from './tryamm-scout-sales.mjs'
const channels=new Set(['website','short-video','email','social','referral'])
const count=v=>Number.isSafeInteger(v)&&v>=0&&v<=1000000000
export function reviewGrowthCampaign({campaignId,channel,impressions,visits,inquiries,qualified,bookings,spendCents}={}){
 if(typeof campaignId!=='string'||!/^[-A-Za-z0-9_]{1,80}$/.test(campaignId)||!channels.has(channel)||![impressions,visits,inquiries,qualified,bookings,spendCents].every(count)||visits>impressions||inquiries>visits||qualified>inquiries||bookings>qualified)throw Error('Invalid nested campaign counts')
 const ratio=(n,d)=>d?n/d:null
 return {campaignId,channel,metrics:{visitRate:ratio(visits,impressions),inquiryRate:ratio(inquiries,visits),qualificationRate:ratio(qualified,inquiries),bookingRate:ratio(bookings,qualified),costPerBookingCents:bookings?spendCents/bookings:null},nextReview:!impressions?'collect-measurements':!visits?'review-creative':!inquiries?'review-landing-page':!qualified?'review-offer-fit':!bookings?'review-booking-process':'compare-approved-campaigns',sourceVerified:false,draftOnly:true,sendAuthorized:false,spendAuthorized:false}
}
export function prepareGrowthSalesReview(lead,offer){
 const qualification=qualifyLead(lead)
 const proposal=qualification.missing.length===0?proposalDraft({...offer,business:qualification.business}):null
 return {qualification,proposal,requiresHumanReview:true,sendAuthorized:false,spendAuthorized:false,memoryWriteAuthorized:false}
}
