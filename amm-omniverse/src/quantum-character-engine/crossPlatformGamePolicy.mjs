// Original TRYAMM cross-platform game planning contract; no publishing or payouts.
export const GAME_EDITIONS=Object.freeze({
 streetverse:{engine:'tryamm',economy:'tryamm',brand:'original'},
 roblox:{engine:'luau',economy:'robux',brand:'platform-licensed'},
 'fortnite-lego':{engine:'uefn',economy:'epic-engagement',brand:'partner-license'},
 brickverse:{engine:'tryamm',economy:'tryamm',brand:'original'},
 minecraft:{engine:'bedrock-content',economy:'marketplace',brand:'platform-licensed'},
 fortnite:{engine:'uefn',economy:'epic-engagement',brand:'platform-licensed'},
 sbox:{engine:'sbox',economy:'platform-approved',brand:'platform-licensed'},
 voxelverse:{engine:'tryamm',economy:'tryamm',brand:'original'},
 'streetverse-retro':{engine:'tryamm-2d',economy:'tryamm',brand:'original'},
 'streetverse-racing':{engine:'tryamm',economy:'tryamm',brand:'original'},
 'streetverse-academy':{engine:'tryamm',economy:'tryamm',brand:'original'},
 'streetverse-ar':{engine:'tryamm-ar',economy:'tryamm',brand:'original'},
 starverse:{engine:'tryamm',economy:'tryamm',brand:'original'},
 'faithverse':{engine:'tryamm',economy:'tryamm',brand:'original'},
 'streetverse-sports':{engine:'tryamm',economy:'tryamm',brand:'original'},
 'streetverse-tycoon':{engine:'tryamm',economy:'tryamm',brand:'original'},
 'streetverse-fashion':{engine:'tryamm',economy:'tryamm',brand:'original'},
 'streetverse-music':{engine:'tryamm',economy:'tryamm',brand:'original'},
 'streetverse-medical':{engine:'tryamm',economy:'tryamm',brand:'original'},
 'streetverse-logistics':{engine:'tryamm',economy:'tryamm',brand:'original'},
 'streetverse-justice':{engine:'tryamm',economy:'tryamm',brand:'original'},
 'streetverse-kids':{engine:'tryamm',economy:'tryamm',brand:'original'},
 'streetverse-holodrama':{engine:'tryamm',economy:'tryamm',brand:'original'},
 'streetverse-vr':{engine:'tryamm',economy:'tryamm',brand:'original'},
 'streetverse-pc':{engine:'tryamm',economy:'tryamm',brand:'original'},
 'streetverse-mobile':{engine:'tryamm',economy:'tryamm',brand:'original'}
})
export const FAMILY_MISSIONS=Object.freeze(['delivery','city-construction','business-management','music-practice','driving-course','campus-learning','parkour','community-service'])
export function planGameEdition({edition,mission,rightsReviewed=false,platformApproved=false,ageRatingReviewed=false,privacyReviewed=false,safetyReviewed=false,deviceTested=false}={}){
 const config=Object.hasOwn(GAME_EDITIONS,edition)?GAME_EDITIONS[edition]:null
 const missing=[]
 if(!config)missing.push('unknown-edition')
 if(!FAMILY_MISSIONS.includes(mission))missing.push('unsupported-family-mission')
 for(const [key,value] of Object.entries({rightsReviewed,platformApproved,ageRatingReviewed,privacyReviewed,safetyReviewed,deviceTested}))if(value!==true)missing.push(key)
 return {edition,mission,engine:config?.engine??null,economy:config?.economy??null,status:missing.length?'blocked':'independent-review-required',missing,externalCheckoutAuthorized:false,crossPlatformCurrencyAuthorized:false,personalDataExportAuthorized:false,publicationAuthorized:false,payoutAuthorized:false}
}
