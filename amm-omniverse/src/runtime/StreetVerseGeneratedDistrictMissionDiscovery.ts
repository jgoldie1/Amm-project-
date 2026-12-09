import { validatePreviewMissionAnchors, type GeneratedDistrictMissionAnchor } from './StreetVerseGeneratedDistrictMissionAnchors'

export type GeneratedDistrictMissionDiscovery = GeneratedDistrictMissionAnchor & {
 cityId:string
 playerId:'streetverse-player'
 rarity:'common'
 locationId:string
 discoveredAt:string
 source:'generated-district-proximity'
}
export type MissionDiscoveryState = {discoveredMissionIds:string[]}
export function createMissionDiscoveryState():MissionDiscoveryState{return{discoveredMissionIds:[]}}
/** Pure deterministic proximity check. Caller persists discovered IDs for the player's session. */
export function discoverGeneratedDistrictMissions(
 cityId:string,
 anchors:GeneratedDistrictMissionAnchor[],
 playerPosition:{x:number;y:number;z:number},
 state:MissionDiscoveryState,
 timestamp:string,
):GeneratedDistrictMissionDiscovery[]{
 if(typeof cityId!=='string'||!cityId.trim()||cityId.length>100)throw new Error('Invalid mission discovery city')
 if(!playerPosition||![playerPosition.x,playerPosition.y,playerPosition.z].every(n=>typeof n==='number'&&Number.isFinite(n)&&Math.abs(n)<=10000))throw new Error('Invalid player position')
 if(typeof timestamp!=='string'||!timestamp.trim()||timestamp.length>80)throw new Error('Invalid discovery timestamp')
 const valid=validatePreviewMissionAnchors(anchors)
 const found:GeneratedDistrictMissionDiscovery[]=[]
 for(const anchor of valid){
  const key=cityId+':'+anchor.missionId
  if(state.discoveredMissionIds.includes(key))continue
  const dx=playerPosition.x-anchor.position.x,dy=playerPosition.y-anchor.position.y,dz=playerPosition.z-anchor.position.z
  if(dx*dx+dy*dy+dz*dz>anchor.radius*anchor.radius)continue
  state.discoveredMissionIds.push(key)
  found.push({...anchor,cityId,playerId:'streetverse-player',rarity:'common',locationId:key,discoveredAt:timestamp,source:'generated-district-proximity'})
 }
 return found
}
