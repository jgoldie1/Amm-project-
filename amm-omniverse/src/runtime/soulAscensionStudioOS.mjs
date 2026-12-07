import {createHash} from 'node:crypto';
import {studios,compileStudioRun} from './soulAscensionStudioDirector.mjs';
const freezeRows=rows=>Object.freeze(rows.map(Object.freeze));
export const platforms=freezeRows([{id:'center-riser',x:0,z:-7,width:6,depth:4,height:1.2},{id:'left-dance-podium',x:-6,z:-7,width:3,depth:3,height:.6},{id:'right-dance-podium',x:6,z:-7,width:3,depth:3,height:.6},{id:'upper-showcase',x:0,z:-10,width:8,depth:2,height:1.8}]);
export function virtualRiserCue({id,from=0,to,seconds=4,occupied=false,clearanceVerified=false}={}){
 const p=platforms.find(x=>x.id===id);if(!p||![from,to,seconds].every(Number.isFinite)||from<0||to<0||from>p.height||to>p.height||seconds<3||seconds>30||Math.abs(to-from)/seconds>.35)throw Error('invalid_virtual_riser');
 if(occupied!==false||clearanceVerified!==true)throw Error('virtual_riser_blocked');
 return {id,from,to,seconds,virtualOnly:true,physicalControl:false,renderVerified:false};
}
export function crowdDancePlan({rows=4,columns=6,bpm=112,seatedMode=false}={}){
 if(!Number.isInteger(rows)||rows<1||rows>4||!Number.isInteger(columns)||columns<1||columns>6||!Number.isFinite(bpm)||bpm<60||bpm>180||typeof seatedMode!=='boolean')throw Error('invalid_crowd');
 return [-1,1].flatMap(side=>Array.from({length:rows*columns},(_,i)=>({id:'crowd-'+side+'-'+i,x:side*(6+(i%columns)*1.4),z:4+Math.floor(i/columns)*1.5,phase:(i%4)*60/bpm,mode:seatedMode?'seated-groove':'standing-groove',collisionVerified:false})));
}
export function podcastPlan({title,minutes=30,guests=1,consentVerified=false,recordingRights=false}={}){
 if(typeof title!=='string'||!title.trim()||title.length>160||!Number.isInteger(minutes)||minutes<10||minutes>180||!Number.isInteger(guests)||guests<0||guests>6)throw Error('invalid_podcast');
 return {title,minutes,tracks:['host',...Array.from({length:guests},(_,i)=>'guest-'+(i+1)),'music','effects','master'],segments:[{kind:'intro',seconds:60},{kind:'conversation',seconds:minutes*60-120},{kind:'outro',seconds:60}],recordingEligibleForReview:consentVerified===true&&recordingRights===true,recordingStarted:false,transcriptVerified:false};
}
export function holoAdPlacement({assetId,sponsorId,seconds,zone,rightsCleared=false,sponsorVerified=false,disclosure=false}={}){
 if(typeof assetId!=='string'||!assetId.trim()||typeof sponsorId!=='string'||!sponsorId.trim()||!Number.isInteger(seconds)||seconds<5||seconds>60||!['stage-screen','podcast-break','game-board','lobby','broadcast-overlay'].includes(zone))throw Error('invalid_ad');
 return {assetId,sponsorId,seconds,zone,eligibleForReview:rightsCleared===true&&sponsorVerified===true&&disclosure===true,displayStarted:false,paidImpressions:0};
}
export const studioPackages=freezeRows([{id:'creator',monthlyUsd:49,maxStudios:1},{id:'independent',monthlyUsd:199,maxStudios:3},{id:'enterprise',monthlyUsd:null,maxStudios:20}]);
export function compileLicenseManifest({tenantId,packageId,studioIds,rightsVerified=false}={}){
 const p=studioPackages.find(x=>x.id===packageId);
 if(typeof tenantId!=='string'||!/^[-a-z0-9]{1,64}$/.test(tenantId)||!p||!Array.isArray(studioIds)||!studioIds.length||studioIds.length>p.maxStudios||new Set(studioIds).size!==studioIds.length||!studioIds.every(id=>studios.some(s=>s.id===id)))throw Error('invalid_license_manifest');
 const manifest={tenantId,packageId,studioIds:[...studioIds].sort(),rightsVerified:rightsVerified===true,licenseIssued:false,authorizationVerified:false,proposedPricing:true};
 return {...manifest,sha256:createHash('sha256').update(JSON.stringify(manifest)).digest('hex')};
}
export function buildStudioProduction({studioId,program}={}){return {...compileStudioRun({studioId,program}),platforms:platforms.map(x=>({...x})),crowd:crowdDancePlan(),renderVerified:false,productionCertified:false};}
