// Source inventory, not production certification. Do not store private contact details.
export const ARCHIVE_MODULES=Object.freeze([
 ['yahavah-grocery','components/UnifiedCommerceHub.tsx'],['all-american-beauty','components/UnifiedCommerceHub.tsx'],['supply-plug-global','components/UnifiedCommerceHub.tsx'],['all-american-store','foundation/allAmericanRetailRecovery.ts'],['holofon','foundation/allAmericanRetailRecovery.ts'],['holo-fridge','components/HoloFridge.tsx'],['warehouse','components/VirtualWarehouseNetwork.tsx'],['kingdoms-press','components/KingdomsPressOperations.tsx'],['metaverse-bible','runtime/MetaverseBibleSessionRuntime.ts'],['holo-delivery','holoDelivery/holoDeliveryCore.ts'],['holo-music','music/HoloMusic.ts'],['ministry-network','game/holographic/MinistryBroadcastNetwork.ts'],['crossverse','runtime/CrossVerseConsentRuntime.ts'],['quantum-automation','data/streetVerseQuantumDiscordZapier.ts'],['merchant-onboarding','commerce/merchantOnboarding.ts'],['world-construction','runtime/StreetVerseConstructAutoBridge.ts'],['quantum-sourcing','runtime/QuantumSourcingRuntime.ts'],['quantum-payment','runtime/QuantumPaymentNetwork.ts'],['hologpt-repair','runtime/HoloGPTAutonomousRepairEngine.ts']
].map(([id,source])=>Object.freeze({id,source:'src/'+source,status:'source-located',productionVerified:false})))
export const CREATOR_RECOVERY=Object.freeze([
 {id:'kim-lucii',businessId:'kim-lucii',characterId:null,status:'owner-review'},
 {id:'jasmine-dilland',businessId:'jasmine-dilland',characterId:null,status:'owner-review'},
 {id:'pretty-next-door',characterId:'pretty-next-door',status:'identity-review'},
 {id:'rebecca-jameson',status:'business-details-pending'},
 {id:'new-york-creator-slot',status:'identity-pending'}
].map(Object.freeze))
export function creatorInviteDraft({creatorId,channel,ownerApproved=false}={}){
 if(ownerApproved!==true||!CREATOR_RECOVERY.some(x=>x.id===creatorId&&!['identity-pending','business-details-pending'].includes(x.status))||!['bigo','discord','instagram','tiktok','manual'].includes(channel))return null
 return {creatorId,channel,status:'draft-only',autoSend:false,requiresRecipientConsent:true,requiresHumanReview:true}
}
