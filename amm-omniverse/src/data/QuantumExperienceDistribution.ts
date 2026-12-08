// Distribution roadmap; no store enrollment, payment or publication authority.
export const QUANTUM_DISTRIBUTION_CHANNELS=[
 {id:'web',label:'TRYAMM web / PWA',platform:'browser',priority:1,accountFeeCents:null,feeCadence:'none specified',gates:['browser-functional-regression','mobile-accessibility','privacy','checkout-policy','release-review']},
 {id:'google-play',label:'Google Play',platform:'android',priority:2,accountFeeCents:2500,feeCadence:'one-time account',gates:['signed-aab','developer-verification','play-policy','data-safety','billing-policy','android-device-test','store-approval']},
 {id:'steam',label:'Steam',platform:'pc',priority:3,accountFeeCents:10000,feeCadence:'per app',gates:['desktop-package','steam-onboarding','controller-test','pc-performance','store-review','store-approval']},
 {id:'epic',label:'Epic Games Store',platform:'pc',priority:4,accountFeeCents:10000,feeCadence:'per game',gates:['desktop-package','pc-crossplay-if-multiplayer','achievement-parity-if-applicable','epic-review','store-approval']},
 {id:'meta',label:'Meta Horizon Store',platform:'xr',priority:5,accountFeeCents:null,feeCadence:'verify with platform',gates:['quest-compatible-package','organization-verification','real-headset-test','virtual-reality-checks','data-use-checkup','store-approval']},
 {id:'apple',label:'Apple App Store',platform:'ios',priority:6,accountFeeCents:9900,feeCadence:'annual membership',gates:['signed-ios-build','apple-membership','ios-device-test','privacy','billing-policy','app-review','store-approval']},
 {id:'itch',label:'itch.io',platform:'pc-web',priority:7,accountFeeCents:null,feeCadence:'verify with platform',gates:['downloadable-or-web-build','license-notices','distribution-policy','release-review']},
 {id:'gog',label:'GOG',platform:'pc',priority:8,accountFeeCents:null,feeCadence:'verify with platform',gates:['desktop-package','publisher-acceptance','distribution-policy','store-approval']},
 {id:'microsoft',label:'Microsoft Store / Xbox',platform:'pc-console',priority:9,accountFeeCents:null,feeCadence:'verify with platform',gates:['platform-specific-package','partner-enrollment','certification','store-approval']},
 {id:'playstation',label:'PlayStation',platform:'console',priority:10,accountFeeCents:null,feeCadence:'verify with platform',gates:['partner-enrollment','platform-specific-port','hardware-certification','store-approval']},
 {id:'nintendo',label:'Nintendo',platform:'console',priority:11,accountFeeCents:null,feeCadence:'verify with platform',gates:['partner-enrollment','platform-specific-port','hardware-certification','store-approval']}
] as const
export const NUMERICA_COMMUNITY_OPPORTUNITIES=[
 {id:'community-history',label:'Chicago and African American living history',purpose:'Consent-based oral histories, community archives, Black cultural heritage and local historians; credit and compensate contributors under agreed terms.',metric:'reviewed stories with contributor consent'},
 {id:'creator-jobs',label:'Creator and workforce pathways',purpose:'Offer paid commissioned work where funded, accessible training and portfolio opportunities for artists, builders, musicians and developers.',metric:'paid contracts and completed training'},
 {id:'local-commerce',label:'Neighborhood business digital twins',purpose:'Opt-in storefronts and business discovery with transparent fees and owner-controlled listings.',metric:'verified businesses and completed orders'},
 {id:'education',label:'Schools, libraries and museums',purpose:'Accessible science, history and workforce experiences; age-appropriate content and educator review.',metric:'institutional pilots and learning outcomes'},
 {id:'future-construction',label:'Future construction and infrastructure',purpose:'Scenario-based housing, transport and energy planning; no real construction or engineering approval from a simulation.',metric:'reviewed scenarios and client contracts'},
 {id:'connectivity',label:'NuMerica connectivity and accessibility',purpose:'Explore affordable connectivity partnerships and device-independent access; no unsupported carrier, coverage or broadband claims.',metric:'authorized carrier agreements and accessible service uptake'}
] as const
export const QUANTUM_EXPERIENCE_RD=[
 {id:'holographic-reality',label:'Holographic Reality Simulation',goal:'Layer original spatial assets, occlusion, light and interaction over versioned worlds; distinguish screen effects from physical holograms.'},
 {id:'world-streaming',label:'Quantum scene streaming',goal:'Bounded cell streaming, adaptive LOD, caching and recovery with measured memory and frame budgets.'},
 {id:'multiplayer-state',label:'Cross-store multiplayer and Passport',goal:'Server-authoritative identity, platform-compliant account linking and entitlement reconciliation.'},
 {id:'chronoverse',label:'Cosmic-to-future ChronoVerse',goal:'Source-labeled history, speculative worlds, timeline isolation and return portals.'},
 {id:'creator-economy',label:'Original creator marketplace',goal:'Rights-verified content packages, transparent payouts, accessible creator tools and moderation.'},
 {id:'spatial-compute',label:'Spatial interaction and mixed reality',goal:'Device capability gates, room safety, opt-in spatial anchors, privacy and real-device testing.'}
] as const
export const DISTRIBUTION_POLICY={automaticPublish:false,automaticPurchase:false,storeSpecificBilling:true,privateCoreExcluded:true,thirdPartyLicenseNoticesRequired:true,noCrossStoreEntitlementAssumption:true} as const
export function assessDistribution(id:string,passed:readonly string[]){
 const target=QUANTUM_DISTRIBUTION_CHANNELS.find(c=>c.id===id)
 if(!target)throw Error('Unknown distribution channel')
 const missing=target.gates.filter(g=>!passed.includes(g))
 return {id,missing,evidenceCoverageComplete:missing.length===0,approved:false,publishAuthority:false,canCharge:false}
}
