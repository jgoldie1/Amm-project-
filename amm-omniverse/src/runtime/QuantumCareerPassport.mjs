import {LIFE_LESSONS} from './StreetVerseLifeAcademy.mjs'
import {LITERACY_LESSONS} from './QuantumFinancialLiteracy.mjs'
import {HOLO_MISSIONS} from './OmniExchangeHoloAcademy.mjs'
// Explicit local practice record only. Client storage is not authoritative evidence.
export const CAREER_PATHS=Object.freeze([
 {id:'finance',title:'Financial literacy and market research',lessons:['budget','banking','credit','investment','forex'],destination:'/omniexchange#financial-literacy'},
 {id:'business',title:'Business and entrepreneurship',lessons:['budget','business','career','storefront'],destination:'/business-app'},
 {id:'technology',title:'Technology and cybersecurity',lessons:['coding','cybersecurity','robotics','reading'],destination:'/hologpt'},
 {id:'community',title:'Community resources and logistics',lessons:['stewardship','logistics','transport','agriculture'],destination:'/ai-cafe'},
 {id:'science',title:'Science and engineering',lessons:['math','science','energy','space'],destination:'/streetverse?global=1'},
 {id:'service',title:'Public service foundations',lessons:['healthcare','justice','security','career'],destination:'/streetverse?global=1'},
 {id:'creative',title:'Creative and sports industries',lessons:['music','sports','business','reading'],destination:'/streetverse?global=1'}
].map(p=>Object.freeze({...p,lessons:Object.freeze(p.lessons)})))
export const CAREER_PROGRESS_KEYS=Object.freeze({world:'tryamm:universal-mission.world-state.v2',literacy:'omniexchange-financial-literacy-v1',markets:'omniexchange-holo-academy-progress-v1'})
const list=value=>Array.isArray(value)?value.filter(x=>typeof x==='string'):[] 
export function buildCareerPassport({worldMissionIds=[],literacyIds=[],marketIds=[]}={}){
 const world=new Set(list(worldMissionIds)),literacy=new Set(list(literacyIds)),markets=new Set(list(marketIds))
 const knownLiteracy=new Set(LITERACY_LESSONS.map(l=>l.id))
 const lessons=LIFE_LESSONS.filter(l=>world.has('streetverse-life-'+l.id)||(knownLiteracy.has(l.id)&&literacy.has(l.id))).map(l=>({id:l.id,title:l.title,streetverse:world.has('streetverse-life-'+l.id),literacy:knownLiteracy.has(l.id)&&literacy.has(l.id)}))
 const ids=new Set(lessons.map(l=>l.id))
 const marketLessons=HOLO_MISSIONS.filter(l=>markets.has(l.id)).map(l=>({id:l.id,title:l.title}))
 const pathways=CAREER_PATHS.map(p=>({...p,completed:p.lessons.filter(id=>ids.has(id)).length,total:p.lessons.length,foundationReviewed:p.lessons.every(id=>ids.has(id))}))
 return {lessons,marketLessons,pathways,learningXp:(lessons.length+marketLessons.length)*100,availableXp:(LIFE_LESSONS.length+HOLO_MISSIONS.length)*100,source:'local-unverified-practice',credentialAwarded:false,employmentGuaranteed:false,externalExecutionAllowed:false,financialReward:false}
}
export function readCareerPassport(storage){
 const read=key=>{try{return JSON.parse(storage.getItem(key)||'null')}catch{return null}}
 return buildCareerPassport({worldMissionIds:read(CAREER_PROGRESS_KEYS.world)?.completedMissionIds,literacyIds:read(CAREER_PROGRESS_KEYS.literacy),marketIds:read(CAREER_PROGRESS_KEYS.markets)})
}
