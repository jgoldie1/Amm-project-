import {createBookProductionPlan,BOOK_ADAPTATION_OFFERS} from '../data/ImmersiveBookProduction'
import {useEffect,useRef,useState} from 'react'
import {compileBookScene,IMMERSIVE_BOOK_FORMATS,type BookKind} from '../data/ImmersiveBookCompiler'
type Props={scriptureOnly?:boolean;initialTitle?:string}
export default function ImmersiveBookStudio({scriptureOnly=false,initialTitle=''}:Props){
 const [title,setTitle]=useState(scriptureOnly?'Metaverse Bible':initialTitle)
 const [kind,setKind]=useState<BookKind>(scriptureOnly?'scripture-study':'original-fiction')
 const [chapter,setChapter]=useState('')
 const [sourceReference,setSourceReference]=useState('')
 const [sceneBrief,setSceneBrief]=useState('')
 const [plan,setPlan]=useState<ReturnType<typeof compileBookScene>|null>(null)
 const [production,setProduction]=useState<ReturnType<typeof createBookProductionPlan>|null>(null)
 const [status,setStatus]=useState('Prepare a chapter scene. No manuscript upload, payment or publication is required.')
 const [consent,setConsent]=useState(false)
 const studioRef=useRef<HTMLElement>(null)
 useEffect(()=>{
  if(!scriptureOnly)return
  const receive=(event:Event)=>{
   const d=(event as CustomEvent<{book?:string;chapter?:number;edition?:string;reference?:string;source?:string}>).detail
   if(!d||d.edition!=='kjv'||d.source!=='connected-kjv-reader'||typeof d.book!=='string'||d.book.length>60||typeof d.chapter!=='number'||!Number.isSafeInteger(d.chapter)||d.chapter<1||d.chapter>150||d.reference!==d.book+' '+d.chapter)return
   setTitle('Metaverse Bible');setKind('scripture-study');setChapter(d.reference)
   setSourceReference('Connected KJV reader — '+d.reference+' (independent source review pending)')
   setSceneBrief('Prepare a source-labeled educational reconstruction for '+d.reference+'. Keep Scripture text separate from commentary, generated dialogue and scene interpretation.')
   setPlan(null);setProduction(null);setConsent(false)
   setStatus('Chapter coordinates received. Review the source reference and prepare the scene. No verse text was sent to AI.')
   studioRef.current?.scrollIntoView({block:'start'})
  }
  window.addEventListener('tryamm:immersive-book-chapter-selected',receive)
  return()=>window.removeEventListener('tryamm:immersive-book-chapter-selected',receive)
 },[scriptureOnly])
 const control:React.CSSProperties={minHeight:48,padding:10,width:'100%',boxSizing:'border-box',color:'#fff',background:'#101b28',border:'1px solid #69879a',borderRadius:8,fontSize:16}
 const edit=()=>{setPlan(null);setProduction(null);setConsent(false)}
 function prepare(){try{const input={title,chapter,kind,sourceReference,sceneBrief};setPlan(compileBookScene(input));setProduction(createBookProductionPlan(input));setStatus('Chapter preview manifest prepared. Source and adaptation rights are not yet verified.')}catch(e){setPlan(null);setProduction(null);setStatus(e instanceof Error?e.message:'Could not prepare chapter.')}}
 function queue(){if(!plan||!consent)return;window.dispatchEvent(new CustomEvent('tryamm:time-machine-world-foundry-request',{detail:plan.request}));setStatus('Scene request sent to the local Foundry. Check Time Machine for build receipts; delivery and playable assets are not confirmed.')}
 return <section ref={studioRef} aria-label="Immersive book studio" style={{marginTop:12,padding:16,border:'1px solid #9581bc',borderRadius:14,color:'#fff',background:'#111022'}}>
 <h2>Kingdoms Press • Immersive Book Studio</h2><p>Adapt a chapter into a source-labeled scene for the shared World Foundry. Use only material you own or have permission to adapt.</p>
 <div style={{display:'grid',gap:8}}>
 <label>Book title<input style={control} value={title} maxLength={180} onChange={e=>{setTitle(e.target.value);edit()}}/></label>
 <label>Book category<select style={control} value={kind} disabled={scriptureOnly} onChange={e=>{setKind(e.target.value as BookKind);edit()}}><option value="original-fiction">Original fiction</option><option value="nonfiction">Nonfiction</option><option value="scripture-study">Scripture study</option></select></label>
 <label>Chapter or passage<input style={control} value={chapter} maxLength={80} onChange={e=>{setChapter(e.target.value);edit()}}/></label>
 <label>Source or edition reference (required for nonfiction / Scripture)<input style={control} value={sourceReference} maxLength={250} onChange={e=>{setSourceReference(e.target.value);edit()}}/></label>
 <label>Original scene brief (do not paste confidential manuscripts)<textarea style={{...control,minHeight:100}} value={sceneBrief} maxLength={1000} onChange={e=>{setSceneBrief(e.target.value);edit()}}/></label>
 <button style={control} onClick={prepare}>PREPARE CHAPTER PREVIEW</button>
 </div>
 {plan&&<div><p><strong>{plan.truthLabel}</strong></p><p>{plan.title} — {plan.chapter}</p><p>Target editions: {IMMERSIVE_BOOK_FORMATS.join(' • ')}</p><label style={{display:'flex',alignItems:'center',gap:8,minHeight:48}}><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)}/>I have permission to request this adaptation preview.</label><button style={control} disabled={!consent} onClick={queue}>SEND SCENE TO WORLD FOUNDRY</button></div>}
 {production&&<section aria-label="Book adaptation production plan"><h3>Book-to-world production plan</h3><p>These are proposed tasks, not completed AI jobs.</p><ol>{production.jobs.map(j=><li key={j.id}>{j.label} • {j.worker} • {j.status}</li>)}</ol><button style={control} disabled={!consent} onClick={()=>{window.dispatchEvent(new CustomEvent('tryamm:hologpt-study-context',{detail:{prompt:production.prompt,source:'immersive-book-studio'}}));setStatus('HoloGPT proposal prompt prepared. Review and submit it yourself; no automatic AI request or charge.')}}>PREPARE HOLOGPT ADAPTATION PROPOSAL</button></section>}
 <details><summary>Proposed publishing offers</summary>{BOOK_ADAPTATION_OFFERS.map(o=><p key={o.id}>{o.label} — {o.priceCents===null?'Custom quote':o.priceCents===0?'Free preview':'USD '+(o.priceCents/100).toFixed(2)+' / '+o.unit}</p>)}<p>Proposed only. Checkout and publication remain disabled.</p></details>
 <p role="status">{status}</p><a href="/time-machine-foundry" style={{color:'#b9e8ff',display:'inline-flex',minHeight:48,alignItems:'center'}}>OPEN TIME MACHINE FOUNDRY</a>
 <p>Generated dialogue and reconstruction are not scripture. Physical XR testing, chapter-level rights, editorial review and real commerce verification remain required.</p>
 </section>
}
