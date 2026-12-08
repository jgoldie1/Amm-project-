// Original experience catalog. Dates are approximate era labels, not complete archive coverage.
export const CHRONO_ERAS = [
 {id:'big-bang',label:'Early universe',era:'Approximately 13.8 billion years ago',mode:'SPACE',objective:'Visualize cosmic expansion and early matter; no claim of direct observation of the initial instant.'},
 {id:'first-stars',label:'First stars and galaxies',era:'Early universe',mode:'SPACE',objective:'Explore evidence-based stellar formation simulations.'},
 {id:'solar-system',label:'Formation of the solar system',era:'Approximately 4.6 billion years ago',mode:'SPACE',objective:'Explore a simulated protoplanetary disk and forming planets.'},
 {id:'early-earth',label:'Early Earth and origin-of-life hypotheses',era:'Precambrian',mode:'RECONSTRUCTION',objective:'Explore geological evidence and clearly distinguish unresolved origin-of-life hypotheses.'},
 {id:'cambrian',label:'Cambrian seas',era:'Cambrian period',mode:'RECONSTRUCTION',objective:'Explore reconstructed marine ecosystems with uncertainty labels.'},
 {id:'triassic',label:'Triassic world',era:'Triassic period',mode:'RECONSTRUCTION',objective:'Build a period-specific ecosystem and early dinosaur habitats.'},
 {id:'jurassic',label:'Jurassic dinosaurs',era:'Jurassic period',mode:'RECONSTRUCTION',objective:'Explore fossil-informed dinosaurs and environments; separate speculative behavior.'},
 {id:'cretaceous',label:'Cretaceous world',era:'Cretaceous period',mode:'RECONSTRUCTION',objective:'Explore period fauna and a labeled extinction-event simulation.'},
 {id:'ice-age',label:'Ice Age',era:'Pleistocene',mode:'RECONSTRUCTION',objective:'Explore glacial landscapes and reconstructed megafauna.'},
 {id:'early-human',label:'Early human societies',era:'Prehistoric human history',mode:'RECONSTRUCTION',objective:'Explore archaeological evidence and distinguish known practices from conjecture.'},
 {id:'ancient',label:'Ancient civilizations',era:'Ancient history',mode:'RECONSTRUCTION',objective:'Build source-reviewed settlements and educational missions from diverse cultures.'},
 {id:'faith-chrono',label:'Faith Chrono',era:'Biblical historical periods',mode:'RECONSTRUCTION',objective:'Explore source-labeled Scripture-region settings and clearly labeled interpretations.'},
 {id:'medieval',label:'Medieval worlds',era:'Medieval period',mode:'RECONSTRUCTION',objective:'Build period-specific towns, trade and daily life with regional context.'},
 {id:'industrial',label:'Industrial revolution',era:'Industrial era',mode:'RECONSTRUCTION',objective:'Explore factories, railways, invention and social history.'},
 {id:'chicago-1996',label:'Chicago community archive',era:'1996',mode:'RECONSTRUCTION',objective:'Reconstruct approved neighborhood references; do not invent private histories.'},
 {id:'present',label:'Present-day worlds',era:'Present day',mode:'RECONSTRUCTION',objective:'Build contemporary districts from authorized evidence, not live tracking.'},
 {id:'future-2050',label:'Future cities and construction',era:'2050 scenario',mode:'SIMULATION',objective:'Design possible housing, transport, clean energy and urban systems with explicit assumptions.'},
 {id:'future-space',label:'Future space settlements',era:'Speculative future',mode:'SPACE',objective:'Simulate hypothetical habitats, mobility and resource constraints; no prediction claims.'}
] as const
export const CHRONO_REVENUE_CATALOG=[
 {id:'free-explore',label:'Free discovery portal',kind:'free',suggestedPriceCents:0,unit:'preview'},
 {id:'era-pass',label:'Single era adventure',kind:'one-time',suggestedPriceCents:499,unit:'experience'},
 {id:'chrono-membership',label:'Chrono Explorer membership',kind:'subscription',suggestedPriceCents:999,unit:'month'},
 {id:'classroom',label:'Classroom history and science license',kind:'subscription',suggestedPriceCents:4900,unit:'classroom/month'},
 {id:'museum-tour',label:'Museum / heritage immersive tour',kind:'quote',suggestedPriceCents:null,unit:'project'},
 {id:'future-design',label:'Future construction digital twin studio',kind:'quote',suggestedPriceCents:null,unit:'project'},
 {id:'creator-world',label:'Original creator era packs and licensed tours',kind:'marketplace',suggestedPriceCents:null,unit:'approved listing'}
] as const
export function makeChronoRequest(id:string){
 const era=CHRONO_ERAS.find(e=>e.id===id)
 if(!era)throw Error('Unknown timeline era')
 return {id:era.id,title:era.label,era:era.era,mode:era.mode,evidenceLevel:era.mode==='SIMULATION'?'hypothetical scenario':'source-review-required',objective:era.objective,description:era.objective,source:'chrono-experience-catalog',autoPreview:true}
}
export const CHRONO_COMMERCE_POLICY={status:'proposed-pricing-only',checkoutEnabled:false,entitlementAuthority:'server',requireVerifiedPayment:true,requireAssetRights:true,noAutomaticCharges:true} as const
