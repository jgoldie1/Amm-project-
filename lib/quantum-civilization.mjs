import {planTimeTravel} from './quantum-time-machine.mjs';
import {regionalProfile} from './quantum-regional-intelligence.mjs';
import {planInterior} from './quantum-interior.mjs';
import {routeAudio} from './quantum-world-audio.mjs';
import {beatTimeline} from './quantum-npc-beat.mjs';
// Planning only: modern regional metadata must not be represented as historical fact.
export function planCivilization({timeline,language='en-US',floors=3}={}){
 const time=planTimeTravel(timeline);
 const interior=planInterior(floors);
 const regional=time.mode==='PRESENT'?regionalProfile({destination:time.destination,preferredLanguage:language}):null;
 return {worldKey:time.worldKey,timeline:time,regional,interior,audio:routeAudio({event:'footstep'}),rhythm:beatTimeline({bars:1}),historicalLocalizationRequired:time.mode!=='PRESENT',runtimeVerified:false,publishApproved:false};
}
