import type {GameplayAction} from '../simulation/gameplaySimulationBridge'
import {completeStubbsCharacterMission, readStubbsRelationshipLedger} from './meetTheStubbsRelationshipMemory'
import {getStubbsPassport,MEET_THE_STUBBS_FAMILY_FRIENDS} from './meetTheStubbsFamilyFriends'

export type StubbsFamilyMission={
 id:string
 characterId:string
 title:string
 objective:string
 action:GameplayAction
 milestone:string
 minMeetings:number
 objectiveTarget:number
}
const SOCIAL_CREATOR_STARTER_MISSIONS:StubbsFamilyMission[]=Array.from({length:10},(_,index)=>{
 const slot=String(index+1).padStart(2,'0')
 return {id:`stubbs-social-creator-${slot}-first-live`,characterId:`social-creator-${slot}`,title:`Creator Slot ${slot}: First Live`,objective:'Meet the creator, complete one creator activity, and capture a Reel or LIVE moment.',action:'host-creator-event',milestone:`social-creator-${slot}-introduced`,minMeetings:1,objectiveTarget:3}
})
const CURATED_STUBBS_FAMILY_MISSIONS:StubbsFamilyMission[]=[
 {"id":"stubbs-nikki-logistics","characterId":"nikki","title":"Nikki: Freight Dispatch","objective":"Complete a fictional dispatch and delivery activity.","action":"complete-delivery","milestone":"nikki-logistics","minMeetings":1,"objectiveTarget":3},
 {"id":"stubbs-donce-stream","characterId":"donce","title":"Donce: Creator Game Night","objective":"Rehearse a gaming showcase and animation presentation in the virtual creator studio.","action":"host-creator-event","milestone":"donce-stream","minMeetings":1,"objectiveTarget":3},
 {"id":"stubbs-alton-security","characterId":"alton-stubbs","title":"Alton: Community Safety","objective":"Complete a fictional access-control, incident reporting and de-escalation showcase. No real security service is authorized.","action":"host-creator-event","milestone":"alton-security","minMeetings":1,"objectiveTarget":3},
 {"id":"stubbs-detroit-chapter","characterId":"bj-stubbs","title":"BJ: Detroit Connections","objective":"Meet BJ and complete a fictional Detroit travel and neighborhood connection challenge.","action":"complete-transit-mission","milestone":"detroit-chapter","minMeetings":1,"objectiveTarget":3},
 {"id":"stubbs-detroit-camera","characterId":"kevon","title":"Kevon: Detroit Through the Lens","objective":"Plan a fictional Detroit creator shoot, rehearse and complete a virtual showcase.","action":"host-creator-event","milestone":"detroit-camera","minMeetings":1,"objectiveTarget":3},
 {"id":"stubbs-legacy-walk","characterId":"kenny-stubbs","title":"Kenny: Family Legacy Walk","objective":"Explore a fictional family district route and return to Kenny.","action":"complete-transit-mission","milestone":"legacy-walk","minMeetings":1,"objectiveTarget":3},
 {"id":"stubbs-community-day","characterId":"donce","title":"Donce: Community Day","objective":"Complete a fictional community creator activity with Donce.","action":"host-creator-event","milestone":"community-day","minMeetings":1,"objectiveTarget":3},
 {"id":"stubbs-first-broadcast","characterId":"isaiah-stubbs","title":"Isaiah: First Broadcast","objective":"Plan an original fictional TV segment and complete a virtual creator event without publishing real media.","action":"host-creator-event","milestone":"first-broadcast","minMeetings":1,"objectiveTarget":3},
 {"id":"stubbs-neighborhood-social","characterId":"nikki","title":"Nikki: Neighborhood Social","objective":"Meet Nikki and complete a fictional community event.","action":"host-creator-event","milestone":"neighborhood-social","minMeetings":1,"objectiveTarget":3},
 {"id":"stubbs-family-story","characterId":"sarah","title":"Sarah: Family Story Day","objective":"Create a fictional family story scene and complete a virtual creator event.","action":"host-creator-event","milestone":"family-story","minMeetings":1,"objectiveTarget":3},
 {id:'stubbs-benny-omni-guide',characterId:'benny',title:'Omni Guide',objective:'Guide a player from the family district into a connected TRYAMM experience.',action:'host-creator-event',milestone:'omni-guide',minMeetings:1,objectiveTarget:3},
 {id:'stubbs-simone-postal-route',characterId:'simone-johnson',title:'Family Postal Route',objective:'Complete a neighborhood mail and package route connecting homes and businesses.',action:'complete-delivery',milestone:'postal-connector',minMeetings:1,objectiveTarget:3},
 {id:'stubbs-alb-block-purpose',characterId:'al-b',title:'Purpose on the Block',objective:'Complete a neighborhood business-building mission.',action:'open-business',milestone:'block-builder',minMeetings:1,objectiveTarget:3},
 {id:'stubbs-asia-holo-explorer',characterId:'asia-watson',title:'Explore the Holo Lane',objective:'Host a creator event connecting the family district to HoloVerse.',action:'host-creator-event',milestone:'holo-explorer',minMeetings:1,objectiveTarget:3},
 {id:'stubbs-deon-game-run',characterId:'deon-ham',title:'Family Game Run',objective:'Complete a neighborhood delivery challenge through GameVerse.',action:'complete-delivery',milestone:'game-runner',minMeetings:1,objectiveTarget:3},
 {id:'stubbs-bj-street-builder',characterId:'bj-stubbs',title:'Build Your Lane',objective:'Complete a neighborhood delivery and return to BJ.',action:'complete-delivery',milestone:'street-builder',minMeetings:1,objectiveTarget:3},
 {id:'stubbs-kenosha-legacy',characterId:'kenosha-pennifor',title:'Legacy Walk',objective:'Complete a family-history route through the district.',action:'host-creator-event',milestone:'legacy-keeper',minMeetings:1,objectiveTarget:3},
 {id:'stubbs-raymond-route',characterId:'raymond-jarreau',title:'Another Route',objective:'Complete a transit route that connects the family district.',action:'complete-transit-mission',milestone:'route-finder',minMeetings:1,objectiveTarget:3},
 {id:'stubbs-shawndell-creator',characterId:'shawndell-shelton',title:'Creator Family',objective:'Host a creator event in the district.',action:'host-creator-event',milestone:'family-creator',minMeetings:1,objectiveTarget:3},
 {id:'stubbs-marcus-city-intro',characterId:'marcus',title:'Marcus: Show Me the City',objective:'Meet Marcus, travel to a marked StreetVerse stop, and return with the route unlocked.',action:'complete-transit-mission',milestone:'marcus-city-intro',minMeetings:1,objectiveTarget:3},
 {id:'stubbs-tatti-creator-intro',characterId:'tatti',title:'Tatti: Creator Introduction',objective:'Complete a creator activity and capture the moment for Reels or LIVE.',action:'host-creator-event',milestone:'tatti-creator-intro',minMeetings:1,objectiveTarget:3},
 {id:'stubbs-brielle-creator-intro',characterId:'brielle',title:'Brielle: 64-Track Creator Check-In',objective:'Meet Brielle, open the 64-Track Studio, complete one creator activity, and capture a Reel or LIVE moment.',action:'host-creator-event',milestone:'brielle-creator-intro',minMeetings:1,objectiveTarget:3},
 {id:'stubbs-mike-city-intro',characterId:'mike',title:'Mike: Neighborhood Link',objective:'Meet Mike and complete a neighborhood connection mission.',action:'complete-delivery',milestone:'mike-neighborhood-link',minMeetings:1,objectiveTarget:3},
 {id:'stubbs-alphonso-city-intro',characterId:'alphonso',title:'Alphonso: Neighborhood Link',objective:'Meet Alphonso and complete a neighborhood connection mission.',action:'complete-delivery',milestone:'alphonso-neighborhood-link',minMeetings:1,objectiveTarget:3},
 {id:'stubbs-jasmine-creator-intro',characterId:'jasmine',title:'Jasmine: Creator Introduction',objective:'Complete a creator showcase and capture a Reel or LIVE moment.',action:'host-creator-event',milestone:'jasmine-creator-intro',minMeetings:1,objectiveTarget:3},
 {id:'stubbs-aniyah-64-track-first-session',characterId:'aniyah-stubbs',title:'Aniyah: First 64-Track Session',objective:'Open 64-Track Studio, start one original creator project, and capture the session as a Reel or LIVE moment.',action:'host-creator-event',milestone:'aniyah-64-track-first-session',minMeetings:1,objectiveTarget:3},
 {id:'stubbs-tae-monroe-creator-intro',characterId:'tae-monroe',title:'Tae Monroe: Creator Introduction',objective:'Complete a creator showcase and connect it to BIGO, TikTok, Reels or LIVE.',action:'host-creator-event',milestone:'tae-monroe-creator-intro',minMeetings:1,objectiveTarget:3},
 {id:'stubbs-marcus-open-mic',characterId:'marcus',title:'Marcus: From Verse to Stage',objective:'Prepare an original verse, rehearse and perform at a virtual creator event.',action:'host-creator-event',milestone:'marcus-open-mic',minMeetings:1,objectiveTarget:3},
 {id:'stubbs-alton-heir',characterId:'alton-stubbs',title:'Alton: The Heir',objective:'Stage a fictional House of Ellington family-history scene and capture the performance.',action:'host-creator-event',milestone:'alton-heir',minMeetings:1,objectiveTarget:3},
 {id:'stubbs-kevon-film',characterId:'kevon',title:'Kevon: Behind the Lens',objective:'Plan a virtual shoot, stage the scene and complete a creator showcase.',action:'host-creator-event',milestone:'kevon-film',minMeetings:1,objectiveTarget:3},
 {id:'stubbs-lateasia-beauty',characterId:'lateasia-monroe',title:'LaTeasia: Beauty Showcase',objective:'Prepare a virtual salon showcase and host a creator event.',action:'host-creator-event',milestone:'lateasia-beauty',minMeetings:1,objectiveTarget:3},
 ...SOCIAL_CREATOR_STARTER_MISSIONS,
 {id:'stubbs-cash-bae-first-live',characterId:'cash-bae',title:'Cash Bae: Philly Creator Welcome',objective:'Meet Cash Bae, complete three creator activities, and return to finish the welcome mission.',action:'host-creator-event',milestone:'cash-bae-creator-welcome',minMeetings:1,objectiveTarget:3},
]
const CURATED_CHARACTER_IDS=new Set(CURATED_STUBBS_FAMILY_MISSIONS.map(m=>m.characterId))
export const STUBBS_FAMILY_MISSIONS:StubbsFamilyMission[]=[
 ...CURATED_STUBBS_FAMILY_MISSIONS,
 ...MEET_THE_STUBBS_FAMILY_FRIENDS.filter(c=>!CURATED_CHARACTER_IDS.has(c.id)).map((c):StubbsFamilyMission=>({
 id:'stubbs-'+c.id+'-welcome',characterId:c.id,title:c.displayName+': Neighborhood Welcome',objective:'Meet the character and complete a fictional neighborhood creator activity.',action:'host-creator-event',milestone:c.id+'-welcome',minMeetings:1,objectiveTarget:3
 })),
]
export function availableStubbsFamilyMissions(characterNameOrId:string){
 const passport=getStubbsPassport(characterNameOrId)
 if(!passport)return []
 const memory=readStubbsRelationshipLedger()[passport.id]
 return STUBBS_FAMILY_MISSIONS.filter(m=>m.characterId===passport.id&&(memory?.metCount||0)>=m.minMeetings&&!memory?.missionIds.includes(m.id))
}
export function finishStubbsFamilyMission(missionId:string,context:{cityId:string;neighborhoodId:string}){
 const mission=STUBBS_FAMILY_MISSIONS.find(m=>m.id===missionId)
 if(!mission)return
 const recorded=completeStubbsCharacterMission(mission.characterId,mission.id,{milestone:mission.milestone,...context})
 return {mission,recorded}
}

export type StubbsFamilyMissionProgress={missionId:string;status:'active'|'complete';startedAt:string;completedAt?:string;objectiveCount:number;objectiveTarget:number}
export const STUBBS_FAMILY_MISSION_PROGRESS_KEY='tryamm:stubbs-family.missions.v1'
export function readStubbsFamilyMissionProgress():Record<string,StubbsFamilyMissionProgress>{
 if(typeof localStorage==='undefined')return {}
 try{return JSON.parse(localStorage.getItem(STUBBS_FAMILY_MISSION_PROGRESS_KEY)||'{}')}catch{return {}}
}
export function acceptStubbsFamilyMission(missionId:string){
 const mission=STUBBS_FAMILY_MISSIONS.find(m=>m.id===missionId)
 if(!mission)return
 const progress=readStubbsFamilyMissionProgress()
 if(progress[missionId]?.status==='complete')return progress[missionId]
 const next:StubbsFamilyMissionProgress=progress[missionId]||{missionId,status:'active',startedAt:new Date().toISOString(),objectiveCount:0,objectiveTarget:mission.objectiveTarget}
 progress[missionId]=next
 localStorage.setItem(STUBBS_FAMILY_MISSION_PROGRESS_KEY,JSON.stringify(progress))
 return next
}
export function markStubbsFamilyMissionComplete(missionId:string,context:{cityId:string;neighborhoodId:string}){
 const result=finishStubbsFamilyMission(missionId,context)
 if(!result)return
 const progress=readStubbsFamilyMissionProgress()
 progress[missionId]={missionId,status:'complete',startedAt:progress[missionId]?.startedAt||new Date().toISOString(),completedAt:new Date().toISOString(),objectiveCount:progress[missionId]?.objectiveTarget||result.mission.objectiveTarget,objectiveTarget:progress[missionId]?.objectiveTarget||result.mission.objectiveTarget}
 localStorage.setItem(STUBBS_FAMILY_MISSION_PROGRESS_KEY,JSON.stringify(progress))
 return {...result,progress:progress[missionId]}
}

export function advanceStubbsFamilyMissionObjective(missionId:string,amount=1){
 const mission=STUBBS_FAMILY_MISSIONS.find(m=>m.id===missionId)
 if(!mission)return
 const progress=readStubbsFamilyMissionProgress(),current=progress[missionId]
 if(!current||current.status!=='active')return current
 const objectiveCount=Math.min(current.objectiveTarget,current.objectiveCount+Math.max(0,amount))
 const next={...current,objectiveCount}
 progress[missionId]=next
 localStorage.setItem(STUBBS_FAMILY_MISSION_PROGRESS_KEY,JSON.stringify(progress))
 return {...next,readyToComplete:objectiveCount>=current.objectiveTarget}
}
