// Virtual timeline manifests only; no historical reconstruction or real time travel.
const modes=['COSMIC_MODEL','HISTORICAL','BIBLICAL_NARRATIVE','PRESENT','FUTURE_SIMULATION'];
export function planTimeTravel({destination,mode,year,sourceIds=[]}={}){
 if(typeof destination!=='string'||!/^[A-Za-z0-9_-]{1,80}$/.test(destination)||!modes.includes(mode)||!Number.isSafeInteger(year)||year< -14000000000||year>100000||!Array.isArray(sourceIds)||sourceIds.length>32)throw new RangeError('Invalid timeline');
 const sources=Array.from(sourceIds,s=>{if(typeof s!=='string'||!/^[A-Za-z0-9_-]{1,100}$/.test(s))throw new RangeError('Invalid source');return s;});
 if(mode==='HISTORICAL'&&!sources.length)throw new Error('Historical source references required');
 return {destination,mode,year,sourceIds:[...new Set(sources)],worldKey:destination+':'+mode+':'+year,isolatedInventory:true,sourceVerified:false,runtimeVerified:false,publishApproved:false};
}
