import {planMedia} from '../lib/middleverse-radio-guardian.mjs';
import test from 'node:test';
function tests(){
 let n=0;const eq=(a,b)=>{if(a!==b)throw Error("assertion: "+a+" != "+b);n++};const fail=f=>{let caught=false;try{f()}catch{caught=true}eq(caught,true)};
 const now=10000000,h="a".repeat(64),x={stationId:"all-american-radio",assetId:"demo",kind:"video",placement:"studio"},c={agent:{id:"test-agent",status:"active",revoked:false,scopes:["media:plan"],stations:["all-american-radio","streetverse-radio"]},killSwitch:false,asset:{id:"demo",kind:"video",sha256:h,state:"approved"},scan:{sha256:h,outputSha256:h,result:"clean",sandboxedTranscode:true,checkedAt:now-1000},rights:{assetSha256:h,status:"approved",permissions:["music-video"],territories:["US"],startsAt:now-10000,endsAt:now+10000},territory:"US",moderationApproved:true};
 const p=planMedia(x,c,now);eq(p.readyForHumanReview,true);eq(p.streamAuthorized,false);eq(p.publishAuthorized,false);eq(p.billingAuthorized,false);eq(p.agentExecutionAuthorized,false);
 eq(planMedia(x,{...c,agent:{...c.agent,revoked:true}},now).readyForHumanReview,false);eq(planMedia(x,{...c,agent:{...c.agent,stations:["streetverse-radio"]}},now).readyForHumanReview,false);
 eq(planMedia(x,{...c,scan:{...c.scan,result:"infected"}},now).readyForHumanReview,false);eq(planMedia(x,{...c,scan:{...c.scan,sha256:"b".repeat(64)}},now).readyForHumanReview,false);eq(planMedia(x,{...c,scan:null},now).readyForHumanReview,false);
 eq(planMedia(x,{...c,rights:{...c.rights,endsAt:now}},now).readyForHumanReview,false);eq(planMedia(x,{...c,territory:"CA"},now).readyForHumanReview,false);eq(planMedia(x,{...c,killSwitch:true},now).readyForHumanReview,false);
 eq(planMedia({...x,stationId:"streetverse-radio"},c,now).readyForHumanReview,false);
 const sc={...c,rights:{...c.rights,permissions:["streetverse-video"]}};
 eq(planMedia({...x,stationId:"streetverse-radio",placement:"venue"},sc,now).readyForHumanReview,true);eq(planMedia({...x,stationId:"streetverse-radio",placement:"vehicle"},sc,now).readyForHumanReview,false);
 eq(planMedia(x,{...c,moderationApproved:false},now).readyForHumanReview,false);fail(()=>planMedia({...x,url:"https://example.org"},c,now));fail(()=>planMedia({...x,stationId:"__proto__"},c,now));fail(()=>planMedia({...x,assetId:"../bad"},c,now));
 const audio={...c,asset:{...c.asset,kind:"audio"},rights:{...c.rights,permissions:["streetverse"]}};
 eq(planMedia({...x,stationId:"streetverse-radio",kind:"audio",placement:"vehicle"},audio,now).readyForHumanReview,true);
 return n;
}
test('two station media policy contracts',()=>console.log(tests()+' assertions passed'));
