import {useState} from 'react';
import {HEBREW_KEYS,HEBREW_FINAL_KEYS,editKeyboardText,QPH_COMMAND_KEYS} from '../lib/qph/quantumKeyboard';
type Mode='paleo'|'modern'|'english';
const keyStyle={minHeight:48,minWidth:44,fontSize:22,borderRadius:8,touchAction:'manipulation'} as const;
export default function QuantumHebrewKeyboard(){
 const [mode,setMode]=useState<Mode>('paleo');
 const [value,setValue]=useState('');
 const [status,setStatus]=useState('');
 const press=(key:string)=>{try{setValue(editKeyboardText(value,key));setStatus('')}catch{setStatus('Text limit reached. Copy or clear your text before continuing.')}};
 const keys=mode==='english'?Array.from('abcdefghijklmnopqrstuvwxyz').map(c=>({name:c,char:c})):HEBREW_KEYS.map(k=>({name:k.name,char:k[mode]}));
 const copy=async()=>{try{await navigator.clipboard.writeText(value);setStatus('Text copied.')}catch{setStatus('Clipboard unavailable. Select and copy the text manually.')}};
 return <section aria-label="Quantum Hebrew Keyboard" style={{display:'grid',gap:12,padding:16,border:'1px solid #7494bb',borderRadius:12}}>
 <h2>Quantum Hebrew Keyboard</h2><p>Type Paleo-Hebrew-compatible Unicode, modern Hebrew or English. The alphabet is for writing; QPH currently executes only LET, ADD and PRINT. Device fonts must support the selected script.</p>
 <label htmlFor="qkeyboard-mode">Keyboard mode</label><select id="qkeyboard-mode" value={mode} style={{minHeight:48}} onChange={e=>setMode(e.target.value as Mode)}><option value="paleo">Paleo Hebrew</option><option value="modern">Modern Hebrew</option><option value="english">English</option></select>
 <label htmlFor="qkeyboard-text">Typed text</label><textarea id="qkeyboard-text" value={value} maxLength={4096} dir="auto" rows={5} onChange={e=>setValue(e.target.value)} style={{fontSize:24,width:'100%',boxSizing:'border-box'}}/>
 <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(56px,1fr))',gap:6}}>{keys.map(k=><button key={k.name} type="button" aria-label={'Type '+k.name} style={keyStyle} onClick={()=>press(k.char)}>{k.char}<small style={{display:'block',fontSize:10}}>{k.name}</small></button>)}</div>
 {mode==='modern'&&<div style={{display:'flex',flexWrap:'wrap',gap:6}}>{HEBREW_FINAL_KEYS.map(c=><button key={c} type="button" style={keyStyle} aria-label={'Type final '+c} onClick={()=>press(c)}>{c}</button>)}</div>}
 <div style={{display:'flex',flexWrap:'wrap',gap:6}}>{Array.from('0123456789').map(c=><button key={c} type="button" style={keyStyle} onClick={()=>press(c)}>{c}</button>)}</div>
 <div style={{display:'flex',flexWrap:'wrap',gap:8}}>{[['Space',' '],['Enter','\n'],['Backspace','Backspace'],['Clear','Clear']].map(([label,k])=><button key={label} type="button" style={{...keyStyle,fontSize:16}} onClick={()=>press(k)}>{label}</button>)}<button type="button" style={{...keyStyle,fontSize:16}} onClick={()=>void copy()} disabled={!value}>Copy text</button></div>
 <p role="status">{status}</p><p>Current QPH commands: {QPH_COMMAND_KEYS.map(k=>k.symbol+' '+k.command).join(' · ')}</p>
 <p>Local writing tool. Not a system-wide keyboard driver or hardware product.</p>
 </section>
}
