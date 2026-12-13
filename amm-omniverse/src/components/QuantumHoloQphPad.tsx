import {useId,useState} from 'react';
import {browserAccessibilityStore,loadAccessibilityPreferences,saveAccessibilityPreferences} from '../runtime/QuantumAccessibilityPreferences';
import {HOLO_QPH_KEYS} from '../lib/qph/holoInput';
export default function QuantumHoloQphPad({onKey,onRun}:{onKey:(key:string)=>void;onRun:()=>void}){
 const handId=useId();
 const [holo,setHolo]=useState(()=>loadAccessibilityPreferences(browserAccessibilityStore()).holographic);
 const [hand,setHand]=useState<'left'|'right'|'both'>(()=>loadAccessibilityPreferences(browserAccessibilityStore()).hand);
 const keyStyle={minHeight:48,minWidth:44,borderRadius:8,touchAction:'manipulation',border:holo?'1px solid #78e6ff':'1px solid #a1a1a1',background:holo?'linear-gradient(160deg,#173b59,#091e33)':'#263447',color:'#fff',fontSize:16,boxShadow:holo?'0 0 7px #347f9d,inset 0 0 7px #1b6078':'none'} as const;
 return <details aria-label="Holographic QPH input" style={{border:'1px solid #7494bb',padding:12,borderRadius:12,minWidth:0}}>
 <summary style={{minHeight:48,cursor:'pointer'}}>Open QPH HoloKeyboard</summary>
 <p>Screen-based holographic visual style. No camera, tracking, spatial session or optical projection is activated. All keys use regular accessible buttons. Appearance and hand preference are saved on this device when browser storage is available.</p>
 <label style={{display:'flex',gap:8,minHeight:48,alignItems:'center'}}><input type="checkbox" checked={holo} onChange={e=>{setHolo(e.target.checked);saveAccessibilityPreferences({holographic:e.target.checked},browserAccessibilityStore())}}/>Holographic appearance</label>
 <label htmlFor={handId}>Key alignment</label><select id={handId} value={hand} onChange={e=>{const next=e.target.value as typeof hand;setHand(next);saveAccessibilityPreferences({hand:next},browserAccessibilityStore())}} style={{display:'block',minHeight:48,maxWidth:'100%'}}><option value="both">Full width</option><option value="left">Left hand</option><option value="right">Right hand</option></select>
 <div style={{display:'grid',gap:8,marginTop:10,width:'100%',maxWidth:hand==='both'?640:290,marginLeft:hand==='right'?'auto':0,marginRight:hand==='left'?'auto':0}}>
 <div style={{display:'grid',gridTemplateColumns:'repeat(3,minmax(0,1fr))',gap:6}}>{HOLO_QPH_KEYS.slice(0,3).map(k=><button key={k.id} type="button" aria-label={'Holo '+k.id} style={keyStyle} onClick={()=>onKey(k.id)}>{k.label}</button>)}</div>
 <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(44px,1fr))',gap:6}}>{HOLO_QPH_KEYS.slice(3,-3).map(k=><button key={k.id} type="button" aria-label={'Holo key '+k.id} style={keyStyle} onClick={()=>onKey(k.id)}>{k.label}</button>)}</div>
 <div style={{display:'flex',flexWrap:'wrap',gap:6}}>{HOLO_QPH_KEYS.slice(-3).map(k=><button key={k.id} type="button" aria-label={'Holo '+k.id} style={keyStyle} onClick={()=>onKey(k.id)}>{k.label}</button>)}<button type="button" style={keyStyle} onClick={onRun}>Run QPH</button></div>
 </div></details>
}
