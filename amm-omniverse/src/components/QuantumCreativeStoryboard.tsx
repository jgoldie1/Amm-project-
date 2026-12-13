import {useRef,useState} from 'react'
import {detectAudioTransients,alignSceneCuts} from '../runtime/QuantumAudioSync'
import {compileCreativeStoryboard,creativeToolReview,type CreativeScene} from '../runtime/QuantumCreativePipeline'
const button={minHeight:48,padding:10,borderRadius:10,border:'1px solid #83a5cc',background:'#142b48',color:'#fff',cursor:'pointer'} as const
export default function QuantumCreativeStoryboard(){
 const [title,setTitle]=useState('TRYAMM original production')
 const [scenes,setScenes]=useState<CreativeScene[]>([{title:'Opening',description:'Introduce the setting',seconds:5,style:'cinematic'},{title:'Main scene',description:'Show the main action',seconds:10,style:'diagram'}])
 const [preview,setPreview]=useState<ReturnType<typeof compileCreativeStoryboard>|null>(null)
 const [error,setError]=useState('')
 const [active,setActive]=useState(0)
 const [audio,setAudio]=useState<ReturnType<typeof detectAudioTransients>|null>(null)
 const [timing,setTiming]=useState<ReturnType<typeof alignSceneCuts>|null>(null)
 const [audioError,setAudioError]=useState('')
 const generation=useRef(0)
 const loadAudio=async(file:File|undefined)=>{
  const version=++generation.current;setAudio(null);setTiming(null);setAudioError('')
  if(!file)return
  try{if(file.size>16*1024*1024)throw Error('Too large');const a=detectAudioTransients(await file.arrayBuffer());if(version===generation.current)setAudio(a)}catch{if(version===generation.current)setAudioError('Use a 16-bit PCM WAV (mono/stereo, 8–48 kHz, up to 120 seconds and 16 MiB).')}
 }
 const align=()=>{try{if(!audio||!preview)return;setTiming(alignSceneCuts(preview.scenes.map(s=>s.seconds),audio.transientSeconds,audio.durationSeconds));setAudioError('')}catch{setTiming(null);setAudioError('Audio must cover the complete compiled storyboard.')}}
 const change=(index:number,patch:Partial<CreativeScene>)=>{setScenes(old=>old.map((s,i)=>i===index?{...s,...patch}:s));setPreview(null)}
 const build=()=>{setTiming(null);try{setPreview(compileCreativeStoryboard({title,scenes}));setActive(0);setError('')}catch{setPreview(null);setError('Check scene titles, lengths and the five-minute preview limit.')}}
 const scene=preview?.scenes[active]
 return <section aria-label="Quantum Creative Factory" style={{padding:16,border:'1px solid #29475d',borderRadius:16,display:'grid',gap:12}}>
  <h2>Quantum Creative Factory</h2><p>Original storyboard preview. No external tool execution, media generation or publishing. Do not enter confidential scripts or unlicensed content.</p>
  <label htmlFor="creative-title">Production title</label><input id="creative-title" maxLength={120} value={title} onChange={e=>{setTitle(e.target.value);setPreview(null)}}/>
  {scenes.map((s,i)=><fieldset key={i} style={{display:'grid',gap:8,minWidth:0,border:'1px solid #55769c',borderRadius:10}}><legend>Scene {i+1}</legend>
   <label htmlFor={'scene-title-'+i}>Scene title</label><input id={'scene-title-'+i} value={s.title} maxLength={80} onChange={e=>change(i,{title:e.target.value})}/>
   <label htmlFor={'scene-description-'+i}>Description</label><textarea id={'scene-description-'+i} value={s.description} maxLength={500} onChange={e=>change(i,{description:e.target.value})}/>
   <label htmlFor={'scene-seconds-'+i}>Duration in seconds</label><input id={'scene-seconds-'+i} type="number" min={1} max={60} value={s.seconds} onChange={e=>change(i,{seconds:Number(e.target.value)})}/>
   <label htmlFor={'scene-style-'+i}>Preview style</label><select id={'scene-style-'+i} value={s.style} onChange={e=>change(i,{style:e.target.value as CreativeScene['style']})}><option value="cinematic">Cinematic</option><option value="diagram">Diagram</option><option value="paper">Paper</option></select>
   <button type="button" style={button} disabled={scenes.length===1} onClick={()=>{setScenes(old=>old.filter((_,j)=>j!==i));setPreview(null)}}>Remove scene {i+1}</button>
  </fieldset>)}
  <button style={button} type="button" disabled={scenes.length>=12} onClick={()=>{setScenes(old=>[...old,{title:'New scene',description:'',seconds:5,style:'diagram'}]);setPreview(null)}}>Add scene</button>
  <button style={button} type="button" onClick={build}>Compile storyboard</button>
  {error&&<p role="alert">{error}</p>}
  <label htmlFor="creative-audio">Optional original or licensed PCM WAV soundtrack</label><input id="creative-audio" type="file" accept=".wav,audio/wav" onChange={e=>void loadAudio(e.currentTarget.files?.[0])}/>
  <p>Local transient estimates only. Audio is not uploaded, played or rendered by this preview.</p>
  {audio&&<p>{audio.durationSeconds.toFixed(2)} seconds · {audio.transientSeconds.length} estimated transients</p>}
  <button type="button" style={button} disabled={!audio||!preview} onClick={align}>Align scene cuts to audio</button>
  {audioError&&<p role="alert">{audioError}</p>}
  {preview&&timing&&<p>{timing.boundaries.filter(b=>b.alignedToTransient).length} scene cuts aligned to estimated transients. Total duration preserved.</p>}
  {preview&&scene&&<article aria-label="Storyboard preview" style={{display:'grid',gap:10}}>
   <h3>{preview.title}</h3><p role="status">{preview.scenes.length} scenes · {preview.durationSeconds} seconds · Preview only</p>
   <svg role="img" aria-label={'Abstract storyboard frame: '+scene.title} viewBox="0 0 640 360" style={{width:'100%',borderRadius:12,background:scene.style==='paper'?'#cfb88d':'#112c46'}}>
    {scene.style==='cinematic'?<><circle cx="440" cy="120" r="70" fill="#edb65d"/><path d="M0 300L170 120 320 265 460 185 640 310V360H0Z" fill="#344f70"/></>:scene.style==='paper'?<><rect x="60" y="45" width="520" height="270" rx="12" fill="#f7e8ca"/><path d="M100 275L270 110 420 275Z" fill="#9a7352"/></>:<><rect x="45" y="110" width="150" height="110" rx="12" fill="#4388ba"/><path d="M200 165H430" stroke="#9fefff" strokeWidth="8"/><rect x="435" y="110" width="150" height="110" rx="12" fill="#4388ba"/></>}
   </svg><strong>{scene.title}</strong><p style={{overflowWrap:'anywhere'}}>{scene.description}</p><p>{(timing?.boundaries[active]?.startSeconds??scene.startSeconds).toFixed(2)}–{(timing?.boundaries[active]?.endSeconds??scene.endSeconds).toFixed(2)} seconds</p>
   <div style={{display:'flex',gap:8}}><button style={button} disabled={active===0} onClick={()=>setActive(v=>v-1)}>Previous scene</button><button style={button} disabled={active===preview.scenes.length-1} onClick={()=>setActive(v=>v+1)}>Next scene</button></div>
  </article>}
  <details><summary style={{minHeight:48,cursor:'pointer'}}>Creative tool inventory — 15 tools</summary>{creativeToolReview().map(t=><p key={t.name}><strong>{t.name}</strong> — {t.purpose} · {t.state}. License/security review required before new integration.</p>)}</details>
 </section>
}
