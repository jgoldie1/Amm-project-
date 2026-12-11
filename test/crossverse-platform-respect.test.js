'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {decideAudienceEvent,moderationRecommendation}=require('../lib/crossverse-platform-respect');
const grant={provider:'youtube',authorized:true,reviewed:true,expiresAt:1000,kinds:['comment','gift'],destinations:['private-dashboard','youtube','twitch']};
test('private dashboard requires current scoped provider review',()=>{const e={source:'youtube',kind:'comment',now:10};assert.equal(decideAudienceEvent(e).allowed,false);assert.equal(decideAudienceEvent({...e,grant}).allowed,true);assert.equal(decideAudienceEvent({...e,grant,now:1000}).allowed,false);assert.equal(decideAudienceEvent({...e,grant,kind:'like'}).allowed,false);});
test('cross-platform public overlays blocked even with supplied scope; gifts are not payments',()=>{assert.equal(decideAudienceEvent({source:'youtube',kind:'comment',destination:'twitch',grant,now:10}).allowed,false);const g=decideAudienceEvent({source:'youtube',kind:'gift',grant,now:10});assert.equal(g.allowed,true);assert.equal(g.countsAsPayment,false);});
test('moderation remains advisory',()=>{assert.equal(moderationRecommendation({severity:'high',requestedAction:'ban'}).humanApprovalRequired,true);assert.equal(moderationRecommendation({severity:'low',requestedAction:'summarize'}).externalExecution,false);});
