import type {HoloCreatureId} from './HoloCreatureMusicEncounter'
export type DiscoveryJourney={version:1;zone:string|null;stage:'explore'|'scan'|'befriend'|'completed';companions:HoloCreatureId[];completed:string[];previewOnly:true;virtualLocationsOnly:true;gpsCollected:false;physicalVenueAccess:false;realMoney:false;serverEntitlements:false;rankedAuthority:false}
export const CREATURE_DISCOVERY_ZONES:readonly {id:string;name:string;creature:HoloCreatureId;clue:string}[]
export const CREATURE_DISCOVERY_POLICY:Pick<DiscoveryJourney,'previewOnly'|'virtualLocationsOnly'|'gpsCollected'|'physicalVenueAccess'|'realMoney'|'serverEntitlements'|'rankedAuthority'>
export function newCreatureJourney():DiscoveryJourney
export function enterDiscoveryZone(state:DiscoveryJourney,id:string):DiscoveryJourney
export function scanDiscovery(state:DiscoveryJourney):DiscoveryJourney
export function befriendDiscovery(state:DiscoveryJourney):DiscoveryJourney
export function restoreCreatureJourney(raw:unknown):DiscoveryJourney
