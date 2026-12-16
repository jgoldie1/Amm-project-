import {createBellevillePreview} from './StreetVerseBellevilleFamilyWorld.mjs';
// Shared fictional campus generator; no real student records or actual campus access maps.
export function createSchoolWorld({id,displayName,city}={}){
 if(typeof id!=='string'||!/^[a-z0-9-]{1,64}$/.test(id)||typeof displayName!=='string'||!displayName.trim()||displayName.length>100||typeof city!=='string'||!city.trim()||city.length>100)throw Error('Invalid school configuration');
 const base=createBellevillePreview();
 return {...base,id,name:displayName,city,fictional:true,privateByDefault:true,publicStudentProfiles:false,schoolAffiliationVerified:false,liveLocationTracking:false,serviceAccess:['studio','sports','learning','broadcast','family-wallet'],publicationAuthorized:false};
}
export const SCHOOL_TEMPLATES=Object.freeze([
 {id:'belleville-west-inspired',displayName:'Belleville West inspired campus',city:'Belleville'},
 {id:'detroit-school-fictional',displayName:'Detroit student athlete campus',city:'Detroit'},
 {id:'chicago-school-fictional',displayName:'Chicago student athlete campus',city:'Chicago'}
].map(Object.freeze));
const PRICES=Object.freeze({'aniyah-30d-pass':1499,'aniyah-ai-session':999,'aniyah-engineer-session':1499,'aniyah-remote-record':2500,'aniyah-mix-master':4900,'aniyah-soundtrack-package':9900});
// Preview only. Actual catalog price must be resolved again on the server.
export function previewSchoolPurchase({sku,quantity=1,reportedGuardianApproval=false}={}){
 if(!Object.hasOwn(PRICES,sku)||!Number.isSafeInteger(quantity)||quantity<1||quantity>5)throw Error('Invalid service selection');
 return {sku,quantity,currency:'USD',estimatedTotalCents:PRICES[sku]*quantity,reportedGuardianApproval:reportedGuardianApproval===true,guardianVerified:false,checkoutAuthorized:false,entitlementGranted:false,autoRenew:false,moneyMoved:false,required:['authenticated guardian account','verified guardian relationship','age eligibility','specific purchase approval','server catalog and spending limit','one-time approval consumption','payment provider verification','receipt and entitlement reconciliation']};
}
