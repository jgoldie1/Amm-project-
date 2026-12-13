import {useState} from 'react';
import {CAMPUS_FACULTY,facultyMember} from '../education/quantumFaculty';
import {GREENVILLE_CAMPUS_ZONES} from '../runtime/StreetVerseGreenvilleCampusBirthdayRuntime';
import {NOVA_CAMPUS_STATIONS} from '../runtime/StreetVerseNovaCampusRuntime';
import {CAMPUS_CODEQUEST_STAGES,campusCheckpointReady,advanceCampusCodeQuest,type CampusPoint} from '../lib/qph/qphCampusAdventure';
import QuantumHoloQphPad from './QuantumHoloQphPad';
import QPHNovaInstructor from './QPHNovaInstructor';
import {applyHoloQphKey} from '../lib/qph/holoInput';
const button={minHeight:48,borderRadius:10,padding:8,background:'#173e68',color:'#fff',border:'1px solid #7fd8ff',touchAction:'manipulation'} as const;
export default function StreetVerseCampusCodeQuest({worldReady,position}:{worldReady:boolean;position:CampusPoint|null}){
 const [index,setIndex]=useState(0),[open,setOpen]=useState(true),[code,setCode]=useState(''),[notice,setNotice]=useState('');
 const [engaged,setEngaged]=useState(false);
 const stage=CAMPUS_CODEQUEST_STAGES[index],target=stage?GREENVILLE_CAMPUS_ZONES.find(z=>z.id===stage.zoneId):null;
 const station=stage?NOVA_CAMPUS_STATIONS.find(s=>s.id===stage.zoneId):null;
 const instructor=station?facultyMember(CAMPUS_FACULTY[station.id]):null;
 const name=instructor?.name??'NOVA';
 const nearNova=!!station&&!!position&&Math.hypot(position.x-station.x,position.z-station.z)<=6;
 const ready=!!target&&campusCheckpointReady(worldReady,position,target)&&nearNova;
 const distance=target&&position?Math.hypot(position.x-target.x,position.z-target.z):null;
 const answer=(value:string)=>{if(!target||!ready||!engaged)return;const r=advanceCampusCodeQuest(index,value,worldReady,position,target);if(r.passed){setIndex(r.next);setEngaged(false);setCode('');setNotice(r.disposition==='COMPLETE'?'Learning adventure complete!':'Correct! Travel to the next checkpoint.')}else setNotice(r.disposition==='REACH_CHECKPOINT'?'Reach the campus checkpoint first.':'Try again. Your progress is preserved.')};
 return <aside aria-label="StreetVerse campus Hebrew coding adventure" style={{position:'fixed',left:'max(10px,env(safe-area-inset-left))',top:'calc(env(safe-area-inset-top) + 62px)',zIndex:48000,width:open?300:'auto',maxWidth:'calc(100vw - 20px)',maxHeight:'min(52dvh,480px)',overflowY:'auto',background:'#0d1623f5',color:'#fff',border:'1px solid #f1c85b',borderRadius:12,fontFamily:'system-ui'}}>
 <button type="button" aria-expanded={open} style={{...button,width:'100%',textAlign:'left'}} onClick={()=>setOpen(v=>!v)}>Campus CodeQuest · {index}/3 {open?'−':'+'}</button>
 {open&&<div style={{display:'grid',gap:8,padding:10}}>
 <h2 style={{fontSize:17,margin:0}}>Hebrew coding adventure</h2>
 <p style={{fontSize:12,margin:0}}>Scripted digital faculty classroom · educational checkpoints only. Collapse the card while moving.</p>
 {stage&&target?<><strong>{stage.title}</strong><p style={{margin:0,fontSize:12}}>Target: {target.label} · {name} station ({station?.x}, {station?.z})</p><p aria-label="Campus checkpoint status" style={{margin:0,fontSize:12}}>{!worldReady?'Waiting for 3D campus':distance===null?'Waiting for player position':ready?'Checkpoint reached':nearNova?Math.ceil(distance)+' world units to checkpoint':'Approach '+name+' at the teaching station'}</p>
 <button type="button" style={button} disabled={!ready} onClick={()=>{setEngaged(true);setNotice(name+': Welcome! Let us solve this challenge together.')}}>{engaged?'Continue with '+name:'Talk to '+name}</button>{engaged&&<QPHNovaInstructor instructorId={instructor?.id??'nova'} topic={index===0?'alphabet':index===1?'vocabulary':'coding'}/>}<p>{stage.prompt.replace(/^NOVA:/,name+':')}</p>{stage.options.length>0?<div style={{display:'flex',gap:6,flexWrap:'wrap'}}>{stage.options.map(o=><button key={o} type="button" disabled={!ready||!engaged} style={button} onClick={()=>answer(o)}>{o}</button>)}</div>:<><label htmlFor="campus-qph-code">Campus program</label><textarea id="campus-qph-code" dir="ltr" rows={4} maxLength={8192} value={code} onChange={e=>setCode(e.target.value)} style={{width:'100%',boxSizing:'border-box',fontSize:16}}/>{ready&&engaged&&<QuantumHoloQphPad onKey={key=>{try{setCode(applyHoloQphKey(code,key).source)}catch{setNotice('Code limit reached.')}}} onRun={()=>answer(code)}/>}<button type="button" style={button} disabled={!ready||!engaged} onClick={()=>answer(code)}>Check campus code</button></>}</>:<><strong>Three campus challenges completed</strong><p>No cash, game inventory, core XP or verified credentials awarded.</p><button type="button" style={button} onClick={()=>{setIndex(0);setEngaged(false);setNotice('');setCode('')}}>Replay adventure</button></>}
 <p role="status" style={{margin:0,fontSize:12}}>{notice}</p><a href="/vibe-code" style={{color:'#a8dcff',minHeight:48,display:'flex',alignItems:'center'}}>Return to free QPH Academy</a>
 <small>Session-only local training. Location data is not independently verified. No changes to the birthday mission or wallet.</small>
 </div>}
 </aside>;
}
