// Advisory only. Never pass client-controlled context as authoritative evidence.
export const stations=Object.freeze({"all-american-radio":{"label":"All American Radio","surface":"radio","videoSurface":"music-video","programs":["Independent artist rotation","Music video showcase","Interviews","Community programming","Original soundtracks"]},"streetverse-radio":{"label":"StreetVerse Radio","surface":"streetverse","videoSurface":"streetverse-video","programs":["In-game driving radio","Venue music","Virtual concerts","Game news","Parked-screen music videos"]}});
function validId(v){return typeof v==="string"&&/^[A-Za-z0-9_-]{1,96}$/.test(v)}
function digest(v){return typeof v==="string"&&/^[a-f0-9]{64}$/.test(v)}
export function planMedia(input,context,now){
 if(!input||!context||!Number.isSafeInteger(now)||now<0)throw Error("invalid request");
 const station=Object.hasOwn(stations,input.stationId)?stations[input.stationId]:null;
 if(!station||!validId(input.assetId)||!["audio","video"].includes(input.kind)||!["listener","vehicle","venue","studio"].includes(input.placement))throw Error("invalid placement");
 if(Object.keys(input).some(k=>!["stationId","assetId","kind","placement"].includes(k)))throw Error("unexpected input field");
 const reasons=[];
 // Context must be built by an authenticated server from authoritative records, never request JSON.
 const a=context.asset,agent=context.agent;
 if(!agent||!validId(agent.id)||agent.status!=="active"||agent.revoked!==false||!Array.isArray(agent.scopes)||!agent.scopes.includes("media:plan")||!Array.isArray(agent.stations)||!agent.stations.includes(input.stationId))reasons.push("agent-not-authorized");
 if(context.killSwitch!==false)reasons.push("station-paused");
 if(!a||a.id!==input.assetId||a.kind!==input.kind||!digest(a.sha256)||a.state!=="approved")reasons.push("asset-not-approved");
 const scan=context.scan;
 if(!a||!scan||scan.sha256!==a.sha256||scan.result!=="clean"||scan.sandboxedTranscode!==true||scan.outputSha256!==a.sha256||!Number.isSafeInteger(scan.checkedAt)||scan.checkedAt>now||now-scan.checkedAt>86400000)reasons.push("scan-or-transcode-evidence-required");
 const rights=context.rights,permission=input.kind==="video"?station.videoSurface:station.surface;
 if(!a||!rights||rights.assetSha256!==a.sha256||rights.status!=="approved"||!Array.isArray(rights.permissions)||!rights.permissions.includes(permission)||!Array.isArray(rights.territories)||!["US","CA","GB","NG","ZA"].includes(context.territory)||!rights.territories.includes(context.territory)||!Number.isSafeInteger(rights.startsAt)||rights.startsAt>now||!Number.isSafeInteger(rights.endsAt)||rights.endsAt<=now)reasons.push("station-rights-required");
 if(input.stationId==="streetverse-radio"&&input.kind==="video"&&input.placement==="vehicle")reasons.push("vehicle-video-disabled");
 if(context.moderationApproved!==true)reasons.push("moderation-required");
 return {schema:"tryamm.middleverse.media-plan.v1",stationId:input.stationId,station:station.label,assetId:input.assetId,kind:input.kind,placement:input.placement,status:"draft",reasons,readyForHumanReview:reasons.length===0,streamAuthorized:false,publishAuthorized:false,billingAuthorized:false,agentExecutionAuthorized:false};
}
