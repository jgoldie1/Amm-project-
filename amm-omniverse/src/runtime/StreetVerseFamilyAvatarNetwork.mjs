import {createSchoolWorld} from './StreetVerseSchoolNetwork.mjs';
import {YOUTH_NETWORK} from './StreetVerseYouthSocialNetwork.mjs';
// Generic school instances only. Private family identities belong in authenticated storage.
export const FAMILY_WORLD_TEMPLATES=Object.freeze([
 Object.freeze({id:'belleville-family',displayName:'Belleville fictional school district',city:'Belleville',socialBrand:'belleville-social'}),
 Object.freeze({id:'detroit-family',displayName:'Detroit fictional school district',city:'Detroit',socialBrand:'detroit-social'}),
 Object.freeze({id:'greenville-family',displayName:'Greenville fictional campus district',city:'Greenville',socialBrand:'campus-social'})
]);
export function createFamilyWorld(id){
 const template=FAMILY_WORLD_TEMPLATES.find(t=>t.id===id);
 if(!template)throw Error('Unknown family world');
 return {world:createSchoolWorld(template),socialBrand:template.socialBrand,services:[...YOUTH_NETWORK.services],privacy:{...YOUTH_NETWORK.defaults},avatarModes:['manual','face-scan','three-photo'],crossWorldDestinations:FAMILY_WORLD_TEMPLATES.filter(t=>t.id!==id).map(t=>t.id),liveIntegrationVerified:false,playableWorldVerified:false};
}
export function reviewAvatarCreation({mode,ageBand}={}){
 if(!['manual','face-scan','three-photo'].includes(mode)||!['under13','13-17','18plus','unknown'].includes(ageBand))throw Error('Invalid avatar review');
 return {mode,ageBand,reviewOnly:true,manualDesignAvailableInPlan:true,cameraAuthorized:false,photoUploadAuthorized:false,biometricProcessingAuthorized:false,publicSharingAuthorized:false,required:['verified-account-and-age','applicable-guardian-consent','subject-permission','privacy-and-biometric-review','private-storage-and-deletion-controls','rig-and-animation-validation']};
}
