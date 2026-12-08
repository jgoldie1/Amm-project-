import {useEffect,useRef,useState} from 'react'
import {NATURAL_TONE,OMNILIVE_PRESETS,normalizeTrueTone,suggestOmniLiveLighting,processTrueTonePixels,type TrueToneSettings} from '../runtime/QuantumTrueTone'
export default function TrueTonePreview({source}:{source:()=>HTMLVideoElement|null}){
 const [filterTitle,setFilterTitle]=useState(''),[rights,setRights]=useState(false),[exportNotice,setExportNotice]=useState('')
 function exportFilter(){
  if(!filterTitle.trim()||!rights)return
  const data={version:1,title:filterTitle.trim(),settings:normalizeTrueTone(settings),rightsAttested:true,rightsVerified:false,published:false,paymentEnabled:false,licenseIssued:false,status:'local-filter-design-draft'}
  const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='omnilive-filter-design.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);setExportNotice('Filter parameters exported; no camera image or sale included.')
 }
 const canvas=useRef<HTMLCanvasElement>(null)
 const rawFrame=useRef<Uint8ClampedArray|null>(null)
 const [enabled,setEnabled]=useState(false),[settings,setSettings]=useState<TrueToneSettings>({...NATURAL_TONE}),[status,setStatus]=useState('Preview off')
 const sourceRef=useRef(source);sourceRef.current=source
 useEffect(()=>{
  if(!enabled)return
  const target=canvas.current
  const ctx=target?.getContext('2d',{willReadFrequently:true})
  if(!target||!ctx){setStatus('Preview unavailable');return}
  const draw=()=>{
   const video=sourceRef.current()
   if(!video||video.readyState<2||!video.videoWidth){rawFrame.current=null;ctx.clearRect(0,0,target.width,target.height);setStatus('Waiting for active local camera');return}
   const stream=video.srcObject
   if(!(stream instanceof MediaStream)||!stream.getVideoTracks().some(t=>t.enabled&&t.readyState==='live'&&!t.muted)){rawFrame.current=null;ctx.clearRect(0,0,target.width,target.height);setStatus('Local camera inactive');return}
   try{
    const width=Math.min(480,video.videoWidth),height=Math.max(1,Math.round(width*video.videoHeight/video.videoWidth))
    if(target.width!==width||target.height!==height){target.width=width;target.height=height}
    ctx.drawImage(video,0,0,width,height)
    const frame=ctx.getImageData(0,0,width,height)
    rawFrame.current=new Uint8ClampedArray(frame.data)
    frame.data.set(processTrueTonePixels(frame.data,settings));ctx.putImageData(frame,0,0)
    setStatus('Local filtered preview active — outgoing broadcast unchanged')
   }catch{rawFrame.current=null;ctx.clearRect(0,0,target.width,target.height);setStatus('Preview failed; original stream unchanged')}
  }
  draw();const timer=window.setInterval(draw,125)
  return()=>{rawFrame.current=null;window.clearInterval(timer);ctx.clearRect(0,0,target.width,target.height)}
 },[enabled,settings])
 return <section aria-label="Quantum TrueTone LIVE"><h3>Quantum TrueTone LIVE</h3><p>Optional local camera comparison. No recording, face classification, upload or outgoing track modification.</p><button type="button" aria-pressed={enabled} onClick={()=>{setEnabled(v=>!v);setStatus('Preview off')}}>{enabled?'Stop TrueTone preview':'Start TrueTone preview'}</button>{enabled&&<><div style={{display:"flex",flexWrap:"wrap",gap:8}}>{OMNILIVE_PRESETS.map(p=><button key={p.id} type="button" style={{minHeight:44}} onClick={()=>setSettings({...p.settings})}>{p.label}</button>)}<button type="button" style={{minHeight:44}} onClick={()=>{const frame=rawFrame.current;if(frame)setSettings(suggestOmniLiveLighting(frame));else setStatus("Wait for an active local camera frame.")}}>Suggest lighting</button></div>{(['brightness','contrast','saturation','warmth'] as const).map(key=><label key={key} style={{display:'block'}}>{key}: {settings[key]}<input type="range" min={key==='warmth'?-12:key==='brightness'?.8:.85} max={key==='warmth'?12:key==='brightness'?1.25:1.15} step={key==='warmth'?1:.01} value={settings[key]} onChange={e=>setSettings(v=>({...v,[key]:Number(e.target.value)}))}/></label>)}<button type="button" onClick={()=>setSettings({...NATURAL_TONE})}>Reset to natural</button><h4>Quantum Filter Factory</h4><p>Export original numeric filter parameters only. No face images, video frames, or biometric data are included.</p><label>Filter name<input maxLength={80} value={filterTitle} onChange={e=>setFilterTitle(e.target.value)}/></label><label><input type="checkbox" checked={rights} onChange={e=>setRights(e.target.checked)}/> I have rights to this original filter design.</label><button type="button" disabled={!rights||!filterTitle.trim()} onClick={exportFilter}>Download filter design draft</button><p role="status">{exportNotice}</p><canvas ref={canvas} aria-label="Local TrueTone comparison" style={{width:'100%',maxWidth:480}}/></>}<p role="status">{status}</p></section>
}
