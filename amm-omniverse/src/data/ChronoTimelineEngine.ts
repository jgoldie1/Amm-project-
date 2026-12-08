// First-party offline preview state machine. Never authorizes payment, publication,
// real identity, blockchain settlement or historical record mutation.
import {CHRONO_ERAS} from './ChronoExperienceCatalog.ts'
export const TIME_TRAVEL_BIBLE=[
 'time-coordinate','historical-integrity','alternate-timeline','no-paradox',
 'travel-memory','safe-return','evidence-label','inventory-isolation',
 'no-currency-creation','recovery','immersive-quality','asset-rights'
] as const
export type TravelMode='explore'|'education'|'adventure'|'construct'
type Visit={id:string;eraId:string;mode:TravelMode;timeline:string;truthLabel:string}
type Branch={id:string;eraId:string;notes:string[]}
export type ChronoState={
 version:1;sequence:number;active:Visit|null;visits:Visit[];branches:Branch[];
 discoveries:string[];previewOnly:true;canCharge:false;publishAuthority:false
}
export type ChronoAction=
 |{type:'travel';eraId:string;mode:TravelMode}
 |{type:'return'}
 |{type:'discover';discoveryId:string}
 |{type:'alter';description:string}
export const createChronoState=():ChronoState=>({version:1,sequence:0,active:null,visits:[],branches:[],discoveries:[],previewOnly:true,canCharge:false,publishAuthority:false})
const modes=['explore','education','adventure','construct']
const eraExists=(id:string)=>CHRONO_ERAS.some(e=>e.id===id)
const validId=(id:unknown)=>typeof id==='string'&&/^[a-z0-9-]{1,80}$/.test(id)
const truth=(eraId:string,mode:TravelMode)=>{
 if(mode==='adventure'||mode==='construct')return 'FICTIONAL ALTERNATE TIMELINE'
 const era=CHRONO_ERAS.find(e=>e.id===eraId)!
 return era.mode==='SPACE'||era.mode==='SIMULATION'?'SCIENTIFIC / HYPOTHETICAL SIMULATION — NOT OBSERVATION':'RECONSTRUCTION — EVIDENCE REVIEW REQUIRED'
}
export function transitionChrono(state:ChronoState,action:ChronoAction):ChronoState{
 if(state.previewOnly!==true||state.canCharge!==false||state.publishAuthority!==false)throw Error('Invalid preview authority')
 switch(action.type){
 case 'travel':{
  if(state.active)throw Error('Return to the origin portal first')
  if(!eraExists(action.eraId)||!modes.includes(action.mode))throw Error('Invalid time destination or mode')
  if(state.sequence>=10000)throw Error('Preview visit limit reached')
  const n=state.sequence+1, id='visit-'+n
  const fictional=action.mode==='adventure'||action.mode==='construct'
  const timeline=fictional?'branch-'+n:'reference-'+action.eraId
  const visit:Visit={id,eraId:action.eraId,mode:action.mode,timeline,truthLabel:truth(action.eraId,action.mode)}
  return {...state,sequence:n,active:visit,visits:[...state.visits,visit].slice(-100),branches:fictional?[...state.branches,{id:timeline,eraId:action.eraId,notes:[]}].slice(-100):state.branches}
 }
 case 'return':return {...state,active:null}
 case 'discover':{
  if(!state.active||!validId(action.discoveryId))throw Error('Invalid discovery')
  const key=state.active.eraId+':'+action.discoveryId
  if(state.discoveries.includes(key))return state
  return {...state,discoveries:[...state.discoveries,key].slice(-200)}
 }
 case 'alter':{
  if(!state.active||!['adventure','construct'].includes(state.active.mode))throw Error('Historical reference timelines cannot be altered')
  const note=typeof action.description==='string'?action.description.trim():''
  if(!note||note.length>300)throw Error('Invalid fictional change')
  const id=state.active.timeline
  if(!state.branches.some(b=>b.id===id))throw Error('Missing fictional branch')
  return {...state,branches:state.branches.map(b=>b.id===id?{...b,notes:b.notes.includes(note)?b.notes:[...b.notes,note].slice(-50)}:b)}
 }
 default:throw Error('Unsupported timeline action')
 }
}
// Local recovery preserves non-economic discoveries only. Never trust cached authority
// or resume an unverified active trip; return to the origin portal after reload.
export function recoverChronoState(value:unknown):ChronoState{
 const fresh=createChronoState()
 if(!value||typeof value!=='object')return fresh
 const v=value as Record<string,unknown>
 if(v.version!==1||!Array.isArray(v.discoveries))return fresh
 const discoveries=[...new Set(v.discoveries.filter((x):x is string=>typeof x==='string'&&x.length<=161&&x.split(':').length===2&&eraExists(x.split(':')[0])&&validId(x.split(':')[1])))].slice(-200)
 return {...fresh,discoveries}
}
export const ORIGINAL_CHRONO_EXPERIENCES=[
 {id:'primeval-expedition',eraId:'jurassic',title:'Primeval Expedition',mode:'adventure',features:['fossil-informed animals','observation sanctuary','original fictional rescue mission','3D / XR preview target']},
 {id:'cosmic-voyager',eraId:'big-bang',title:'Cosmic Voyager',mode:'education',features:['expansion visualization','scientific uncertainty labels','guided interactive lesson']},
 {id:'faith-journey',eraId:'faith-chrono',title:'Faith Chrono Journey',mode:'education',features:['source-labeled Scripture-region scenes','guided study','historical interpretation labels']},
 {id:'future-foundry',eraId:'future-2050',title:'Future Foundry',mode:'construct',features:['hypothetical construction','fictional timeline isolation','no real engineering certification']},
 {id:'chrono-cinema',eraId:'cretaceous',title:'Chrono Cinema: Lost Worlds',mode:'adventure',features:['original screenplay','camera paths','rights-cleared audio','immersive cinema target']}
] as const
