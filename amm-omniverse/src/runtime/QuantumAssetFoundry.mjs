// Provider-neutral planning; never invokes a paid API or approves a release.
export const capabilities=Object.freeze(["text-to-3d","image-to-3d","multi-view-to-3d","model-edit","part-separation","remesh","uv-layout","pbr-texture","retexture","resize","rig-check","rig","animation","motion-retarget","lod","mesh-compression","texture-compression","format-export","print-prep","asset-passport","reuse","scene-assembly"]);
export function planAsset({kind,existing,proceduralSuitable,rightsReviewed,providerApproved,maxCredits,quotedCredits}){
 if(!["character","vehicle","prop","building","terrain","wardrobe","animation"].includes(kind)||![existing,proceduralSuitable,rightsReviewed,providerApproved].every(x=>typeof x==="boolean")||!Number.isSafeInteger(maxCredits)||maxCredits<0||maxCredits>100000||!Number.isSafeInteger(quotedCredits)||quotedCredits<0||quotedCredits>100000)throw Error("Invalid asset plan");
 let route="manual-review";
 if(rightsReviewed){
 if(existing)route="recover-existing";
 else if(proceduralSuitable)route="native-procedural";
 else if(providerApproved&&quotedCredits>0&&quotedCredits<=maxCredits)route="provider-quote-review";
 }
 return {kind,route,estimatedCredits:route==="provider-quote-review"?quotedCredits:route==="manual-review"?null:0,requiredStages:["rights-review","geometry-review","mobile-budget-review",...(kind==="character"?["skeleton-review","skin-weight-review","animation-review"]:[]),"runtime-playtest"],advisoryOnly:true,generationAuthorized:false,purchaseAuthorized:false,publishAuthority:false};
}
