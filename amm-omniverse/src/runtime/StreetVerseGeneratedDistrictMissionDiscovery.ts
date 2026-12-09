import { createPreviewMissionAnchors, validatePreviewMissionAnchors } from './StreetVerseGeneratedDistrictMissionAnchors'
export type GeneratedDistrictMissionDiscovery = ReturnType<typeof validatePreviewMissionAnchors>[number] & {cityId:string;playerId:'streetverse-player';rarity:'common';locationId:string;discoveredAt:string;source:'generated-district-proximity'}
const discovered = new Set<string>()
export function discoverGeneratedDistrictMissions(cityId:string,anchors:ReturnType<typeof validatePreviewMissionAnchors>,playerPosition:{x:number;y:number;z:number}):GeneratedDistrictMissionDiscovery[]{
 const found:GeneratedDistrictMissionDiscovery[]=[]
 for(const anchor of anchors){const key=cityId+':'+anchor.missionId;if(discovered.has(key))continue;const dx=playerPosition.x-anchor.position.x,dy=playerPosition.y-anchor.position.y,dz=playerPosition.z-anchor.position.z;if(dx*dx+dy*dy+dz*dz>anchor.radius*anchor.radius)continue;discovered.add(key);found.push({...anchor,cityId,playerId:'streetverse-player',rarity:'common',locationId:cityId+':'+anchor.missionId,discoveredAt:new Date().toISOString(),source:'generated-district-proximity'})}
 return found
}
export function resetGeneratedDistrictMissionDiscoveryForTests(){discovered.clear()}
