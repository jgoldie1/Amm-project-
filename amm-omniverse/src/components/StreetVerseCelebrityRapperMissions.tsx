import {CAREER_CHOICES,initialCareerState,applyCareerChoice,type CareerChoice} from '../game/characters/StreetVerseCareerConsequences'
import {useEffect,useMemo,useState} from 'react'
import {CHICAGO_MUSIC_LEGACY_ARTISTS,chicagoMusicLegacyMissionId,createChicagoMusicLegacySteps} from '../data/ChicagoMusicLegacyMissionRegistry'

type Pos={x?:number;z?:number}
type Step={speaker:string;text:string;objective:string;x:number;z:number}
type Mission={id:string;title:string;lane:'CELEBRITY BOSS'|'RAPPER'|'SINGER'|'MUSIC LEGACY';xp:number;steps:Step[];rightsGated?:boolean}

const MUSIC_LEGACY_MISSIONS:Mission[]=CHICAGO_MUSIC_LEGACY_ARTISTS.map((artist,index)=>({
 id:chicagoMusicLegacyMissionId(artist.id),
 title:`Chicago Music Legacy: ${artist.displayName} — ${artist.legacyLabel}`,
 lane:artist.missionLane,
 xp:420+(index%4)*25,
 steps:createChicagoMusicLegacySteps(artist),
 rightsGated:true,
}))
const MISSIONS:Mission[]=[
 {id:'celebrity-boss-01',title:'Celebrity Boss: The Headliner',lane:'CELEBRITY BOSS',xp:420,steps:[
  {speaker:'Bennie',text:'Big arrival in the city. Keep the route clean, get the headliner to soundcheck, and make the moment worth clipping.',objective:'Meet the headliner convoy',x:34,z:-8},
  {speaker:'Nova Crown',text:'I do not need a red carpet. I need a flawless entrance, a live crowd, and a Reel people replay tomorrow.',objective:'Escort Nova Crown to the venue',x:-34,z:34},
  {speaker:'Tour Manager',text:'Soundcheck is late. Get the production crate from the studio before doors open.',objective:'Collect the production crate',x:-42,z:-30},
  {speaker:'Nova Crown',text:'That is how you run a city. Give the crowd one clean finish and we are live.',objective:'Reach the performance stage',x:38,z:38}]},
 {id:'rapper-studio-01',title:'Rapper Mission: Studio Pressure',lane:'RAPPER',xp:300,steps:[
  {speaker:'Bennie',text:'Studio session just went hot. The artist needs the beat pack, the engineer, and a clean take before the deadline.',objective:'Report to Aniyah 64 Track Studio',x:-42,z:-30},
  {speaker:'Kilo Verse',text:'I got the hook. Bring the beat pack and keep the room focused. No wasted bars tonight.',objective:'Pick up the beat pack',x:10,z:-18},
  {speaker:'Engineer Rae',text:'Levels are set. Get back in the booth zone and lock the final take.',objective:'Return for the final take',x:-42,z:-30}]},
 {id:'rapper-city-02',title:'Rapper Mission: City Rollout',lane:'RAPPER',xp:360,steps:[
  {speaker:'Bennie',text:'The single is finished. Now turn the whole city into the rollout.',objective:'Meet the artist at the Riverwalk',x:28,z:-12},
  {speaker:'Jett South',text:'One verse, three locations, no dead energy. We shoot it moving.',objective:'Shoot the downtown Reel moment',x:20,z:28},
  {speaker:'Jett South',text:'Now take it to the neighborhood. I want the business stop in the video too.',objective:'Hit the West Side business stop',x:-72,z:10},
  {speaker:'Bennie',text:'Rollout complete. Push the final moment to Reels and close the mission.',objective:'Finish at the creator stage',x:38,z:38}]},
 ...MUSIC_LEGACY_MISSIONS,
]

const emitDialogue=(mission:Mission,index:number)=>{const line=mission.steps[index];if(!line)return;dispatchEvent(new CustomEvent('tryamm:streetverse-dialogue',{detail:{missionId:mission.id,speaker:line.speaker,text:line.text,objective:line.objective,step:index}}))}

export default function StreetVerseCelebrityRapperMissions(){
 const [pos,setPos]=useState({x:0,z:0}),[mission,setMission]=useState<Mission|null>(null),[step,setStep]=useState(0),[open,setOpen]=useState(false)
 useEffect(()=>{const fn=(e:Event)=>{const d=(e as CustomEvent<Pos>).detail||{};setPos({x:Number(d.x||0),z:Number(d.z||0)})};addEventListener('tryamm:streetverse-player-position',fn);return()=>removeEventListener('tryamm:streetverse-player-position',fn)},[])
 const [career,setCareer]=useState(initialCareerState)
 const [lastCareer,setLastCareer]=useState<{missionId:string;decision:CareerChoice}|null>(()=>{try{const v=JSON.parse(localStorage.getItem('tryamm.streetverse.music-career.last.v1')||'null');return v&&typeof v.missionId==='string'&&CHICAGO_MUSIC_LEGACY_ARTISTS.some(a=>chicagoMusicLegacyMissionId(a.id)===v.missionId)&&['A','B','C','D'].includes(v.decision)?{missionId:v.missionId,decision:v.decision}:null}catch{return null}})
 const decisionRequired=Boolean(mission?.rightsGated&&step===2)
 const current=mission?.steps[step],distance=current?Math.hypot(pos.x-current.x,pos.z-current.z):999
 const nearest=useMemo(()=>MISSIONS.map(m=>({...m,d:Math.hypot(pos.x-m.steps[0].x,pos.z-m.steps[0].z)})).sort((a,b)=>a.d-b.d)[0],[pos])
 const start=(m:Mission)=>{setCareer(initialCareerState());setMission(m);setStep(0);setOpen(true);dispatchEvent(new CustomEvent('tryamm:streetverse-mission-start',{detail:{missionId:m.id,label:m.title,financialReward:false,lane:m.lane,xp:m.xp,rightsGated:Boolean(m.rightsGated),originalMissionWriting:true}}));emitDialogue(m,0)}
 const advance=()=>{if(!mission||!current||!Number.isFinite(distance)||distance>10||(decisionRequired&&!career.decision))return;dispatchEvent(new CustomEvent('tryamm:streetverse-objective-complete',{detail:{missionId:mission.id,step,objective:current.objective,x:current.x,z:current.z}}));if(step<mission.steps.length-1){const next=step+1;setStep(next);emitDialogue(mission,next)}else{if(mission.rightsGated&&career.decision){const record={missionId:mission.id,decision:career.decision};setLastCareer(record);try{localStorage.setItem('tryamm.streetverse.music-career.last.v1',JSON.stringify(record))}catch{}}dispatchEvent(new CustomEvent('tryamm:streetverse-mission-complete',{detail:{missionId:mission.id,label:mission.title,xp:mission.xp,financialReward:false,lane:mission.lane}}));dispatchEvent(new CustomEvent('tryamm:streetverse-reel-moment',{detail:{missionId:mission.id,title:mission.title,lane:mission.lane}}));dispatchEvent(new CustomEvent('tryamm:media-studio-open',{detail:{source:'streetverse-star-mission',missionId:mission.id,rightsGated:Boolean(mission.rightsGated),originalOrClearedMediaOnly:true,title:`${mission.title} Highlight`,caption:`${mission.title} complete in StreetVerse • #TRYAMM #StreetVerse`}}));setMission(null);setStep(0);setOpen(false)}}
 return <div style={{position:'fixed',left:12,top:330,zIndex:16996,fontFamily:'system-ui',color:'#fff'}}>
  {!mission&&!open&&<button onClick={()=>setOpen(true)} style={btn('#ff74c8')}>🎤 STAR MISSIONS</button>}
  {open&&!mission&&<div style={panel}><b>🎤 CELEBRITY + RAPPER MISSIONS</b>{lastCareer&&<div role="status" style={{fontSize:11}}>Last local career decision: {CAREER_CHOICES[lastCareer.decision].label}</div>}<div style={{opacity:.72,fontSize:11,margin:'5px 0 8px'}}>Dialogue missions • original in-world stars + rights-gated Chicago music legacy routes</div><div style={{fontSize:10,opacity:.65,marginBottom:4}}>Nearest: {nearest.title} • {Math.round(nearest.d)}m</div>{MISSIONS.map(m=><button key={m.id} onClick={()=>start(m)} style={{...btn(m.lane==='CELEBRITY BOSS'?'#ffd36b':m.lane==='SINGER'?'#ff9be6':m.lane==='MUSIC LEGACY'?'#c9a7ff':'#77e7ff'),display:'block',width:'100%',marginTop:6,textAlign:'left'}}>{m.title} • {m.xp} XP{m.rightsGated?' • ORIGINAL/CLEARED MEDIA ONLY':''}</button>)}<button onClick={()=>setOpen(false)} style={{...btn('#ddd'),marginTop:8}}>CLOSE</button></div>}
  {mission&&current&&<div style={panel}><b>{mission.title}</b><div style={{fontSize:11,opacity:.7,marginTop:3}}>STEP {step+1}/{mission.steps.length} • {Math.round(distance)}m</div><div style={{marginTop:8,fontWeight:900,color:'#ffd36b'}}>{current.speaker}</div><div style={{fontSize:12,lineHeight:1.35,marginTop:3}}>{current.text}</div><div style={{fontSize:11,marginTop:8,opacity:.8}}>OBJECTIVE: {current.objective}</div>{decisionRequired&&<div style={{marginTop:8}}><b>FICTIONAL CAREER DECISION</b>{(Object.keys(CAREER_CHOICES) as CareerChoice[]).map(choice=><button key={choice} disabled={Boolean(career.decision)||!Number.isFinite(distance)||distance>10} onClick={()=>setCareer(prev=>prev.decision?prev:applyCareerChoice(prev,choice))} style={{...btn('#ffd36b'),display:'block',width:'100%',marginTop:4}}>{choice}. {CAREER_CHOICES[choice].label}</button>)}{career.decision&&<div role="status">{CAREER_CHOICES[career.decision].dialogue} • Simulated funds: {career.funding} • Ownership: {career.ownership}% • Reputation: {career.reputation} • Knowledge: {career.knowledge}</div>}</div>}<button disabled={!Number.isFinite(distance)||distance>10||(decisionRequired&&!career.decision)} onClick={advance} style={{...btn(distance<=10?'#88ffad':'#777'),marginTop:9,width:'100%'}}>{distance<=10?(step===mission.steps.length-1?'COMPLETE + OPEN REEL':'COMPLETE OBJECTIVE'):'GO TO OBJECTIVE'}</button></div>}
 </div>
}
const panel:React.CSSProperties={width:'min(300px, calc(100vw - 24px))',maxHeight:'min(48vh, 420px)',overflowY:'auto',boxSizing:'border-box',padding:12,borderRadius:14,background:'rgba(10,7,20,.94)',border:'1px solid #ff74c866',boxShadow:'0 12px 34px #0009'}
const btn=(color:string):React.CSSProperties=>({minHeight:40,padding:'8px 11px',borderRadius:10,border:'1px solid #ffffff33',background:'#111827ee',color,fontWeight:900,fontSize:11,cursor:'pointer'})
