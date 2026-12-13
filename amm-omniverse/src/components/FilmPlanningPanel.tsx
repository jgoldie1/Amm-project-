import {useState} from 'react'
import filmLaunchDemos from '../data/filmLaunchDemos.json'

const presets=[
  {name:'Short film',prompt:'Establish the character and setting; introduce a conflict; resolve it visually.'},
  {name:'Mini drama',prompt:'Write a three-beat scene with dialogue, a character decision and a cliffhanger.'},
  {name:'Music video',prompt:'Plan performance shots, rhythmic edits and visual motifs around authorized music.'},
  {name:'Business commercial',prompt:'Show a customer problem, a truthful product demonstration and a clear call to action.'},
  {name:'Documentary',prompt:'Plan factual context, authorized interviews and supporting footage; verify all claims.'},
  {name:'Holographic scene',prompt:'Plan spatial staging, accessible viewing alternatives and consistent digital actors.'},
] as const

export default function FilmPlanningPanel({onUsePrompt}:{onUsePrompt:(prompt:string)=>void}){
  const [title,setTitle]=useState('')
  const [brief,setBrief]=useState('')
  const [format,setFormat]=useState<string>(presets[0].name)
  const [shots,setShots]=useState<string[]>(['Establish the setting','Introduce the action','Resolve or close the scene'])
  const [rights,setRights]=useState(false)
  const [status,setStatus]=useState('')
  function loadDemo(id:string){
    const demo=filmLaunchDemos.find(d=>d.id===id)
    if(!demo)return
    if((title.trim()||brief.trim())&&!window.confirm('Replace your current film plan with this demo? Export your existing plan first if needed.'))return
    setTitle(demo.title);setFormat(demo.format);setBrief(demo.brief)
    setShots(demo.shots.map((shot,i)=>'Shot '+(i+1)+' • '+shot.seconds+' seconds: '+shot.description))
    setRights(true);setStatus('Loaded '+demo.durationSeconds+'-second planning template. No footage has been rendered.')
  }
  const valid=Boolean(title.trim()&&brief.trim()&&shots.length&&shots.every(s=>s.trim()))
  function plan(){
    return {schema:'tryamm-film-planning-v1',title:title.trim(),format,brief:brief.trim(),shots:shots.map((description,index)=>({number:index+1,description:description.trim()})),rightsReviewRequested:rights,status:'planning-only'}
  }
  function exportPlan(){
    if(!valid)return
    try{
      const url=URL.createObjectURL(new Blob([JSON.stringify(plan(),null,2)],{type:'application/json'}))
      const link=document.createElement('a')
      link.href=url;link.download='tryamm-film-plan.json'
      document.body.appendChild(link);link.click();link.remove()
      setTimeout(()=>URL.revokeObjectURL(url),1000)
      setStatus('Film planning file download requested. No footage was generated or published.')
    }catch{setStatus('Export failed. Your current plan remains in this open studio.')}
  }
  const field={display:'block',boxSizing:'border-box' as const,width:'100%',padding:12,marginTop:6,background:'#07101a',color:'#fff',border:'1px solid #40556d',borderRadius:8}
  const button={minHeight:44,padding:'10px 14px',background:'#152a3d',color:'#fff',border:'1px solid #53718c',borderRadius:8}
  return <details style={{border:'1px solid #40556d',padding:14,borderRadius:12,marginTop:12}}>
    <summary style={{cursor:'pointer',minHeight:44,fontWeight:800}}>HOLOSTUDIOS • FILM PLANNER & PROMPT VAULT</summary>
    <p>Plan a project before rendering. Templates are original starter prompts, not AI-generated footage. Unsaved plans are temporary; export a copy to keep your work.</p>
    <h3>Launch demonstration projects</h3>
    <div style={{display:'flex',gap:8,flexWrap:'wrap',marginBottom:12}}>{filmLaunchDemos.map(d=><button type="button" key={d.id} style={button} onClick={()=>loadDemo(d.id)}>Load {d.title} ({d.durationSeconds}s)</button>)}</div>
    <label>Film title<input style={field} maxLength={120} value={title} onChange={e=>setTitle(e.target.value)}/></label>
    <div style={{display:'flex',gap:8,flexWrap:'wrap',margin:'12px 0'}}>{presets.map(p=><button type="button" key={p.name} aria-pressed={format===p.name} style={button} onClick={()=>{setFormat(p.name);setStatus('Template selected. Add its instructions to your brief using the button below.')}}>{p.name}</button>)}</div>
    <button type="button" style={button} onClick={()=>setBrief(v=>[v,presets.find(p=>p.name===format)?.prompt||''].filter(Boolean).join('\n').slice(0,4000))}>Insert selected prompt</button>
    <label>Creative brief<textarea style={field} maxLength={4000} rows={4} value={brief} onChange={e=>setBrief(e.target.value)}/></label>
    <h3>Shot list</h3>
    {shots.map((s,i)=><label key={i}>Shot {i+1}<input style={field} maxLength={500} value={s} onChange={e=>setShots(current=>current.map((v,j)=>j===i?e.target.value:v))}/></label>)}
    <div style={{display:'flex',gap:8,flexWrap:'wrap',margin:'12px 0'}}><button type="button" style={button} disabled={shots.length>=12} onClick={()=>setShots(v=>[...v,''])}>Add shot</button><button type="button" style={button} disabled={shots.length<=1} onClick={()=>setShots(v=>v.slice(0,-1))}>Remove last shot</button></div>
    <label><input type="checkbox" checked={rights} onChange={e=>setRights(e.target.checked)}/> Flag music, likeness and asset rights for review before production</label>
    <p>Rights review is a planning reminder, not a license or consent verification.</p>
    <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
      <button type="button" style={button} disabled={!valid} onClick={()=>{onUsePrompt(title.trim()+' — '+format+'\n'+brief.trim()+'\n'+shots.map((s,i)=>(i+1)+'. '+s.trim()).join('\n'));setStatus('Brief copied to the existing creator prompt. No render started.')}}>Use in creator studio</button>
      <button type="button" style={button} disabled={!valid} onClick={exportPlan}>Export film plan</button>
    </div>
    <p role="status">{status}</p>
    <h3>Quick-start lesson</h3><p>Choose a format, write a brief, divide it into shots, review permissions, then capture or import authorized footage in the existing studio. Render, preview and save before considering publication.</p>
  </details>
}
