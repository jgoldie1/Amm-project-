// A deterministic first-party production graph, not an autonomous model or publishing authority.
import {compileBookScene,type BookSceneInput} from './ImmersiveBookCompiler.ts'
export const BOOK_PRODUCTION_STAGES=[
 {id:'source',label:'Source and rights review',dependsOn:[],worker:'Kingdoms Press editorial',humanReview:true},
 {id:'storyboard',label:'Chapter storyboard and learning objectives',dependsOn:['source'],worker:'HoloGPT',humanReview:true},
 {id:'world',label:'World and character asset recipes',dependsOn:['storyboard'],worker:'World Foundry / HoloForge',humanReview:true},
 {id:'audio',label:'Narration, dialogue and captions',dependsOn:['storyboard'],worker:'HoloMusic / audio studio',humanReview:true},
 {id:'film',label:'Scene sequence and cinematic camera plan',dependsOn:['world','audio'],worker:'HoloCinema',humanReview:true},
 {id:'course',label:'Lessons and assessments',dependsOn:['storyboard'],worker:'Quantum Academy',humanReview:true},
 {id:'game',label:'Interactive mission and return portal',dependsOn:['world'],worker:'StreetVerse / ChronoVerse',humanReview:true},
 {id:'quality',label:'Accessibility, source and device testing',dependsOn:['film','course','game'],worker:'Super VQuantum',humanReview:true},
 {id:'publish',label:'Editorial, format and commerce approval',dependsOn:['quality'],worker:'Kingdoms Press',humanReview:true}
] as const
export function createBookProductionPlan(input:BookSceneInput){
 const scene=compileBookScene(input)
 const jobs=BOOK_PRODUCTION_STAGES.map(s=>({...s,status:s.dependsOn.length?'blocked':'review-required',executed:false}))
 const prompt=['Prepare a reviewable adaptation proposal, not a published product.', 'Do not invent or rewrite Scripture; label commentary, translation, fictional dialogue and reconstruction separately.', 'Use original or rights-cleared assets, no personal data, no financial or publishing actions.', 'Return storyboard, scene asset list, narration/caption plan, film sequence, lesson objectives, interactive mission and accessibility checks.', 'Book metadata: '+JSON.stringify({title:scene.title,chapter:scene.chapter,kind:scene.kind,sourceReference:scene.sourceReference,brief:input.sceneBrief.trim()})].join('\n')
 return {schema:'tryamm.immersive-book.production-plan.v1',scene,jobs,prompt,aiExecuted:false,autoPublish:false,canCharge:false,rightsVerified:false}
}
export const BOOK_ADAPTATION_OFFERS=[
 {id:'chapter-preview',label:'Chapter preview',priceCents:0,unit:'preview'},
 {id:'holobook-edition',label:'Immersive HoloBook edition',priceCents:999,unit:'edition'},
 {id:'author-studio',label:'Author Studio membership',priceCents:1900,unit:'month'},
 {id:'classroom-license',label:'Classroom interactive book license',priceCents:4900,unit:'classroom/month'},
 {id:'custom-adaptation',label:'Book-to-world, film or game production',priceCents:null,unit:'quote'}
] as const
export const BOOK_OFFER_POLICY={status:'proposed-only',checkoutEnabled:false,storeSpecificBilling:true,verifiedRoyaltiesRequired:true} as const
