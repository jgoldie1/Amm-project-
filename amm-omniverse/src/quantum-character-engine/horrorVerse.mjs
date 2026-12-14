// Original TRYAMM horror adventure practice loop; no third-party character assets.
import {chooseNuMericaMode} from './numericaXR.mjs'
export const HORROR_GAMES=Object.freeze([
 {id:'shadow-lane',title:'Nightmare on Shadow Lane',role:'Dream Weaver'},
 {id:'camp-blackwater',title:'Camp Blackwater',role:'Hollow Warden'},
 {id:'yellow-raincoat',title:'The Yellow Raincoat Killer',role:'fictional detective mystery'},
 {id:'midnight-crossing',title:'SlasherVerse: Midnight Crossing',role:'supernatural survival'},
 {id:'nightmare-collision',title:'Nightmare Collision',role:'original crossover'}
].map(Object.freeze))
export function newHorrorSession(id,{mode='screen',capabilities={},reducedMotion=true}={}){
 if(!HORROR_GAMES.some(g=>g.id===id))throw Error('Unknown horror game')
 return {id,display:chooseNuMericaMode(mode,capabilities),clues:[],rescued:false,escaped:false,paused:false,reducedMotion:reducedMotion!==false,jumpScares:false,flashingEffects:false,turn:0,rewardAuthorized:false}
}
export function horrorAction(s,action){
 if(action==='pause')return {...s,paused:true}
 if(action==='resume')return {...s,paused:false}
 if(s.paused||s.escaped||s.turn>=100)return s
 if(['clue-a','clue-b','clue-c'].includes(action)&&!s.clues.includes(action))return {...s,clues:[...s.clues,action],turn:s.turn+1}
 if(action==='rescue'&&s.clues.length>=2&&!s.rescued)return {...s,rescued:true,turn:s.turn+1}
 if(action==='escape'&&s.clues.length===3&&s.rescued)return {...s,escaped:true,turn:s.turn+1}
 return s
}
export function reviewHorrorAsset(e={}){
 const missing=['originalOrLicensed','likenessApproved','rigVerified','animationVerified','ageRatingReviewed','comfortTested','deviceTested'].filter(k=>e?.[k]!==true)
 return {missing,status:missing.length?'blocked':'independent-review-required',publicationAuthorized:false}
}
