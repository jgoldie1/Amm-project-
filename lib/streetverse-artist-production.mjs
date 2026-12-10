import catalog from './streetverse-music-time-machine-catalog.js';
import {originalArtistPlans} from './streetverse-original-artist-factory.mjs';
export function artistProductionQueue(){
 const historical=catalog.artistReferences.map(name=>({id:'reference-'+name.toLowerCase().replace(/[^a-z0-9]+/g,'-'),name,identityPolicy:'NAMED_ARTISTIC_REFERENCE',stages:['CREATIVE_DESIGN','RIGHTS_REVIEW','MODEL','RIG','ANIMATION','GAMEPLAY','SUPER_VQUANTUM','REVIEW'],likenessPermission:'UNVERIFIED',voicePermission:'UNVERIFIED',recordingPermission:'UNVERIFIED',assetVerified:false,spawnApproved:false,publishApproved:false}));
 return {historical,optionalOriginals:originalArtistPlans(),runtimeVerified:false};
}
