// Original creature discovery pilot. All destinations are fictional screen-space locations.
// No GPS, camera, real-world access claims, purchases, or server entitlements.
export const CREATURE_DISCOVERY_ZONES=Object.freeze([
 {id:'circle-park',name:'Circle Park virtual garden',creature:'astral-lion',clue:'Look for the golden guardian.'},
 {id:'taylor-street',name:'Taylor Street virtual portal',creature:'quantum-wisp',clue:'Find the blue phase signal.'},
 {id:'campus-library',name:'Greenville virtual library',creature:'specter-sentinel',clue:'Investigate a fictional anomaly.'},
 {id:'music-stage',name:'HoloMusic virtual stage',creature:'rhythm-golem',clue:'Discover the rhythm guardian.'}
].map(x=>Object.freeze(x)))
export const CREATURE_DISCOVERY_POLICY=Object.freeze({previewOnly:true,virtualLocationsOnly:true,gpsCollected:false,physicalVenueAccess:false,realMoney:false,serverEntitlements:false,rankedAuthority:false})
export function newCreatureJourney(){return {version:1,zone:null,stage:'explore',companions:[],completed:[],...CREATURE_DISCOVERY_POLICY}}
const zoneOf=id=>CREATURE_DISCOVERY_ZONES.find(z=>z.id===id)
export function enterDiscoveryZone(state,id){
 if(!zoneOf(id))throw Error('Unknown virtual destination')
 return {...state,zone:id,stage:state.completed.includes(id)?'completed':'scan',...CREATURE_DISCOVERY_POLICY}
}
export function scanDiscovery(state){
 if(state.stage!=='scan'||!zoneOf(state.zone))return state
 return {...state,stage:'befriend'}
}
export function befriendDiscovery(state){
 const zone=zoneOf(state.zone)
 if(!zone||state.stage!=='befriend'||state.completed.includes(zone.id))return state
 return {...state,stage:'completed',completed:[...state.completed,zone.id],companions:[...new Set([...state.companions,zone.creature])],...CREATURE_DISCOVERY_POLICY}
}
export function restoreCreatureJourney(raw){
 // Local convenience only; never trust it for a reward or entitlement.
 const state=newCreatureJourney()
 if(!raw||raw.version!==1||!Array.isArray(raw.completed))return state
 for(const z of CREATURE_DISCOVERY_ZONES)if(raw.completed.includes(z.id)){state.completed.push(z.id);state.companions.push(z.creature)}
 return state
}
