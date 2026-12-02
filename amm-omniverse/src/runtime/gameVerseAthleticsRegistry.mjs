// Recovered July 23 sports design and November 8 Jacobie Visions route references.
// Historical routes are recovery targets, not certified playable destinations.
export const athleticsWorlds=Object.freeze(['Track and Field World','Olympic Kingdom','World Sports Festival'])
export const athleticsEvents=Object.freeze([
 ['100m','sprint'],['200m','sprint'],['400m','sprint'],['4x100m','relay'],
 ['hurdles','hurdles'],['long-jump','jump'],['high-jump','jump'],['pole-vault','vault'],
 ['discus','throw'],['shot-put','throw']
].map(([id,kind])=>Object.freeze({id,kind,certified:false})))
export const athleticsRecoveryRoutes=Object.freeze(['track-field.html','sports-3d.html','olympic.html'])
export const athleticsCareer=Object.freeze(['Greenville University','College athletics','Regional championships','National qualifiers','World Sports Festival','Olympic Kingdom'])
const rows={sprint:['start','stride','finish-lean','reset','pace','sprint'],relay:['start','pass-baton','receive-baton','switch-runner','pace','sprint'],hurdles:['start','jump-hurdle','stride-recovery','reset','stride-adjust','sprint'],jump:['approach','takeoff','landing-control','reset','stride-adjust','sprint'],vault:['approach','plant-pole','vault','release-pole','grip-adjust','sprint'],throw:['prepare','release','power-control','reset','aim','build-momentum']}
export function athleticsControllerProfile(id){
 const event=athleticsEvents.find(e=>e.id===id)
 if(!event)throw Error('Unknown athletics event')
 return Object.freeze({...Object.fromEntries(['A','B','X','Y','LB','RB'].map((key,i)=>[key,rows[event.kind][i]])),START:'pause',BACK:'scoreboard'})
}
