import {prepareTimelineItem,filterTimeline} from './QuantumCrossVerseSocialRelay.mjs';
import {reviewLaunch} from './QuantumChicagoPrizeCompetition.mjs';
import {planDistribution} from './QuantumViralDistributionReview.mjs';
import {reviewAdDelivery} from './QuantumAdvertisingDeliveryReview.mjs';
import {reviewChicagoCreator} from './QuantumChicagoCreatorCampaign.mjs';
export function reviewHealingWorldLaunch({creator,contest={},distribution=[],ads=[],timeline=[]}={}){
 if(!Array.isArray(distribution)||!Array.isArray(ads)||!Array.isArray(timeline))throw Error('Invalid launch input');
 const campaignReviews=distribution.map(planDistribution);
 const totalRequested=distribution.reduce((s,x)=>s+x.requestedCents,0);
 if(distribution.some(x=>!Number.isSafeInteger(x.requestedCents)||!Number.isSafeInteger(x.spentCents)))throw Error('Explicit budget required');
 const spent=distribution.length?distribution[0].spentCents:0;
 if(distribution.some(x=>x.spentCents!==spent))throw Error('Inconsistent budget snapshot');
 const items=timeline.map(prepareTimelineItem);
 return Object.freeze({creator:creator?reviewChicagoCreator(creator):null,contest:reviewLaunch(contest),campaignReviews,adReviews:ads.map(reviewAdDelivery),streetversePreview:filterTimeline(items,'streetverse'),communityPreview:filterTimeline(items,'omnicare360'),budgetEligible:Number.isSafeInteger(totalRequested)&&spent<=5000&&totalRequested<=5000-spent&&campaignReviews.every(x=>x.budgetEligible),charityDonationUrl:'https://www.chicagosfoodbank.org/get-involved/give/',charityFundsCollected:false,productionAuthorized:false,publicationAuthorized:false,spendAuthorized:false});
}
