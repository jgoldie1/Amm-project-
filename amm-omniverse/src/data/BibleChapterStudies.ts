// First-party symbolic chapter scenes. References identify reading assignments, not verified
// historical reconstructions, exact measurements, or generated Scripture.
export type StudyProp='tree'|'water'|'boat'|'tent'|'gate'|'column'|'scroll'|'hill'|'lamp'|'city'|'star'
type Station={id:string;label:string;note:string;prop:StudyProp}
type Chapter={id:string;title:string;reference:string;book:string;chapter:number;stations:readonly Station[]}
export const BIBLE_CHAPTER_STUDIES:readonly Chapter[]=[
 {id:'eden',title:'Garden of Eden',reference:'Genesis 2',book:'Genesis',chapter:2,stations:[
 {id:'garden',label:'Garden',note:'Read the passage and reflect on the garden setting.',prop:'tree'},
 {id:'river',label:'River',note:'Compare the description of rivers with the text; this is not a geographic claim.',prop:'water'},
 {id:'stewardship',label:'Stewardship',note:'Reflect on humanity’s responsibility in the passage.',prop:'scroll'}]},
 {id:'ark',title:'Noah’s Ark',reference:'Genesis 6',book:'Genesis',chapter:6,stations:[
 {id:'materials',label:'Materials',note:'Explore the construction instructions in the source passage.',prop:'tree'},
 {id:'vessel',label:'Vessel concept',note:'Inspect an original symbolic vessel, not a dimensionally accurate ark.',prop:'boat'},
 {id:'preparation',label:'Preparation',note:'Discuss preparation and responsibility using the passage.',prop:'scroll'}]},
 {id:'exodus',title:'Exodus Journey',reference:'Exodus 14',book:'Exodus',chapter:14,stations:[
 {id:'journey',label:'Journey',note:'Read the journey narrative and discuss its setting.',prop:'tent'},
 {id:'sea',label:'Sea crossing study',note:'Consider the narrative; the water model is symbolic.',prop:'water'},
 {id:'reflection',label:'Reflection',note:'Return to the source passage to reflect on deliverance.',prop:'scroll'}]},
 {id:'david',title:'Kingdom of David',reference:'2 Samuel 5',book:'2 Samuel',chapter:5,stations:[
 {id:'settlement',label:'Settlement',note:'Read about the city in the passage; this layout is not archaeological evidence.',prop:'city'},
 {id:'gate',label:'City gate',note:'Discuss leadership and the city setting.',prop:'gate'},
 {id:'record',label:'Study record',note:'Compare the narrative with source-reviewed historical material when available.',prop:'scroll'}]},
 {id:'temple',title:'Solomon’s Temple',reference:'1 Kings 6',book:'1 Kings',chapter:6,stations:[
 {id:'foundation',label:'Foundation',note:'Read the construction description; these models are not an exact temple reconstruction.',prop:'gate'},
 {id:'architecture',label:'Architecture',note:'Compare symbolic architectural elements with the source passage.',prop:'column'},
 {id:'interior',label:'Interior study',note:'Reflect on the building’s purpose as described in the text.',prop:'lamp'}]},
 {id:'esther',title:'Esther',reference:'Esther 4',book:'Esther',chapter:4,stations:[
 {id:'city',label:'City context',note:'Read the chapter before interpreting its historical context.',prop:'city'},
 {id:'palace',label:'Palace context',note:'Explore a conceptual palace marker; exact architecture remains unverified.',prop:'column'},
 {id:'courage',label:'Courage and responsibility',note:'Reflect on the choices described in the passage.',prop:'scroll'}]},
 {id:'messiah',title:'Teachings by the Sea',reference:'Matthew 13',book:'Matthew',chapter:13,stations:[
 {id:'shore',label:'Shoreline',note:'Explore a conceptual shoreline and read the passage.',prop:'water'},
 {id:'boat',label:'Teaching setting',note:'Inspect a symbolic boat; no generated speech is attributed to the Messiah.',prop:'boat'},
 {id:'parable',label:'Parable study',note:'Return to the actual passage for the teachings and interpretation.',prop:'scroll'}]},
 {id:'acts',title:'Early Ministry Journeys',reference:'Acts 16',book:'Acts',chapter:16,stations:[
 {id:'travel',label:'Travel context',note:'Read the chapter to identify places and journeys.',prop:'boat'},
 {id:'community',label:'Community setting',note:'Discuss the communities described in the passage.',prop:'city'},
 {id:'reflection',label:'Mission reflection',note:'Review the source narrative; this is not a recreation of an exact route.',prop:'scroll'}]},
 {id:'revelation',title:'Revelation Symbolic Study',reference:'Revelation 21',book:'Revelation',chapter:21,stations:[
 {id:'vision',label:'Vision',note:'Read the vision as Scripture; the model is one conceptual study aid.',prop:'star'},
 {id:'city',label:'City symbolism',note:'Compare symbolic architecture with the text; no prediction is made.',prop:'city'},
 {id:'reflection',label:'Interpretation',note:'Keep theological interpretations separate from the source passage.',prop:'scroll'}]}
]
export function getChapterStudy(id:string){
 const chapter=BIBLE_CHAPTER_STUDIES.find(c=>c.id===id)
 if(!chapter)throw Error('Unknown chapter study')
 return {...chapter,truthLabel:'CONCEPTUAL SCRIPTURE STUDY — ORIGINAL SYMBOLIC GEOMETRY',previewOnly:true,productionCertified:false,canCharge:false,stations:chapter.stations.map((s,i)=>({...s,z:-4-i*6}))}
}
export type ChapterState={id:string;z:number;visited:string[]}
export function startChapterStudy(id:string):ChapterState{getChapterStudy(id);return{id,z:0,visited:[]}}
export function moveChapterStudy(s:ChapterState,step:1|-1):ChapterState{
 getChapterStudy(s.id)
 if(step!==1&&step!==-1)throw Error('Invalid movement')
 return {...s,z:Math.max(-18,Math.min(0,s.z-step*2))}
}
export function nearbyChapterStation(s:ChapterState){return getChapterStudy(s.id).stations.find(p=>Math.abs(s.z-p.z)<=1)}
export function inspectChapterStation(s:ChapterState):ChapterState{
 const p=nearbyChapterStation(s);if(!p)throw Error('Walk to a study station first')
 return s.visited.includes(p.id)?s:{...s,visited:[...s.visited,p.id]}
}
