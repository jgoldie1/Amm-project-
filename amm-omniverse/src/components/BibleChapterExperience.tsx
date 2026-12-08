import {useEffect,useRef,useState} from 'react'
import * as THREE from 'three'
import {BIBLE_CHAPTER_STUDIES,getChapterStudy,startChapterStudy,moveChapterStudy,nearbyChapterStation,inspectChapterStation,type StudyProp} from '../data/BibleChapterStudies'
export default function BibleChapterExperience(){
 const [id,setId]=useState('eden'),[open,setOpen]=useState(false)
 const [state,setState]=useState(()=>startChapterStudy('eden'))
 const [status,setStatus]=useState('Choose a study chapter.')
 const [renderReady,setRenderReady]=useState(false)
 const host=useRef<HTMLDivElement>(null),launch=useRef<HTMLButtonElement>(null)
 const drawRef=useRef<((z:number)=>void)|null>(null),zRef=useRef(0)
 const chapter=getChapterStudy(id),station=nearbyChapterStation(state)
 useEffect(()=>{
  if(!open||!host.current)return
  const container=host.current
  let renderer:THREE.WebGLRenderer|undefined,scene:THREE.Scene|undefined,observer:ResizeObserver|undefined
  let alive=true,contextLost=false
  try{
   renderer=new THREE.WebGLRenderer({antialias:false,powerPreference:'low-power'})
   renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5))
   scene=new THREE.Scene();scene.background=new THREE.Color('#27374b')
   const camera=new THREE.PerspectiveCamera(65,1,.1,90)
   container.appendChild(renderer.domElement)
   scene.add(new THREE.HemisphereLight(0xeaf4ff,0x78674b,2))
   const sun=new THREE.DirectionalLight(0xffe5bc,2);sun.position.set(8,12,4);scene.add(sun)
   const mesh=(geo:THREE.BufferGeometry,color:number,x:number,y:number,z:number)=>{
    const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color}));m.position.set(x,y,z);scene!.add(m);return m
   }
   const box=(w:number,h:number,d:number,color:number,x:number,y:number,z:number)=>mesh(new THREE.BoxGeometry(w,h,d),color,x,y,z)
   const prop=(kind:StudyProp,x:number,z:number)=>{
    switch(kind){
     case 'tree':mesh(new THREE.CylinderGeometry(.16,.25,1.7,8),0x86572c,x,.85,z);mesh(new THREE.SphereGeometry(.9,12,8),0x4b9153,x,2,z);break
     case 'water':box(2.2,.2,3,0x3485b5,x,.1,z);break
     case 'boat':mesh(new THREE.CylinderGeometry(.9,.45,2.4,6),0x906039,x,.65,z).rotation.z=Math.PI/2;box(1.4,.2,2.5,0xc69a64,x,.9,z);break
     case 'tent':mesh(new THREE.ConeGeometry(1.3,2,4),0xd8b276,x,1,z).rotation.y=Math.PI/4;break
     case 'gate':for(const dx of [-.65,.65])box(.4,2.6,.5,0xc9b18a,x+dx,1.3,z);box(1.7,.5,.6,0xd8c09a,x,2.6,z);break
     case 'column':mesh(new THREE.CylinderGeometry(.4,.55,2.4,12),0xe0cfab,x,1.2,z);box(1.15,.2,1.15,0xe9d8b5,x,2.5,z);break
     case 'scroll':box(1.2,.14,.85,0xe8cb91,x,1.1,z);box(.18,1.1,.18,0x987040,x,.55,z);break
     case 'hill':mesh(new THREE.ConeGeometry(1.3,1.8,6),0x938460,x,.9,z);break
     case 'lamp':mesh(new THREE.CylinderGeometry(.35,.5,1,12),0xc9a74b,x,.5,z);mesh(new THREE.SphereGeometry(.22,12,8),0xffdc82,x,1.2,z);break
     case 'city':for(let i=0;i<3;i++)box(.65,1.3+i*.35,.8,0xc8b38b,x+(i-1)*.75,(1.3+i*.35)/2,z);break
     case 'star':mesh(new THREE.IcosahedronGeometry(.85,0),0xffe5a1,x,2,z);break
    }
   }
   box(4,.16,22,0x777b75,0,-.1,-9)
   for(const p of chapter.stations){box(3,.04,.5,0xe2bb55,0,.01,p.z);prop(p.prop,-3.1,p.z);prop(p.prop,3.1,p.z)}
   const draw=(z:number)=>{
    if(!alive||contextLost||!renderer||!scene)return
    const width=Math.max(1,container.clientWidth),height=Math.max(1,container.clientHeight)
    camera.aspect=width/height;camera.updateProjectionMatrix()
    camera.position.set(0,1.7,z);camera.lookAt(0,1.7,z-6)
    renderer.setSize(width,height,false);renderer.render(scene,camera)
   }
   drawRef.current=draw;observer=new ResizeObserver(()=>draw(zRef.current));observer.observe(container)
   draw(zRef.current);setRenderReady(true)
   renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();contextLost=true;setRenderReady(false);setStatus('3D unavailable. Accessible station controls remain active.')})
  }catch{setRenderReady(false);setStatus('3D unavailable. Accessible station controls remain active.')}
  return()=>{alive=false;observer?.disconnect();drawRef.current=null;scene?.traverse(o=>{if(o instanceof THREE.Mesh){o.geometry.dispose();for(const m of Array.isArray(o.material)?o.material:[o.material])m.dispose()}});renderer?.dispose();renderer?.domElement.remove()}
 },[open,id])
 useEffect(()=>{zRef.current=state.z;drawRef.current?.(state.z)},[state.z])
 const returnToReader=()=>{setOpen(false);setRenderReady(false);window.dispatchEvent(new CustomEvent('tryamm:bible-study-reading-request',{detail:{book:chapter.book,chapter:chapter.chapter}}));setTimeout(()=>document.getElementById('reader')?.scrollIntoView({block:'start'}),0)}
 const btn:React.CSSProperties={minHeight:48,padding:'10px 14px',background:'#28251c',color:'#fff',border:'1px solid #c9b270',borderRadius:8,fontSize:16}
 return <section aria-label="Interactive Bible chapter library" style={{marginTop:12,padding:14,border:'1px solid #c9b270',borderRadius:14}}>
 <h2>Interactive Bible chapter library</h2><p>{chapter.truthLabel}</p>
 <label htmlFor="study-chapter">Study destination</label><select id="study-chapter" style={btn} value={id} disabled={open} onChange={e=>{setId(e.target.value);setState(startChapterStudy(e.target.value));setStatus('Chapter selected.')}}>{BIBLE_CHAPTER_STUDIES.map(c=><option key={c.id} value={c.id}>{c.title} — {c.reference}</option>)}</select>
 <p><strong>{chapter.title}</strong> • {chapter.reference}</p>
 {!open?<button ref={launch} style={btn} onClick={()=>{zRef.current=0;setState(startChapterStudy(id));setStatus('Walk to a study station.');setOpen(true)}}>ENTER CHAPTER STUDY</button>:<>
 <div style={{display:'flex',flexWrap:'wrap',gap:8}}><button style={btn} onClick={returnToReader}>RETURN TO CHAPTER TEXT</button><button style={btn} onClick={()=>setState(s=>moveChapterStudy(s,1))}>WALK FORWARD</button><button style={btn} onClick={()=>setState(s=>moveChapterStudy(s,-1))}>WALK BACK</button><button style={btn} disabled={!station} onClick={()=>{if(station){setState(s=>inspectChapterStation(s));setStatus(station.note)}}}>INSPECT STATION</button></div>
 <p data-testid="chapter-study-progress">Stations visited: {state.visited.length}/3 • Distance: {Math.abs(state.z)} m {station?'• '+station.label:''}</p>
 <div ref={host} aria-label="Conceptual chapter 3D scene" style={{height:250,background:'#27374b',overflow:'hidden'}}/>
 {!renderReady&&<p>Accessible station controls remain available.</p>}
 {state.visited.length===3&&<p>Chapter study walk completed locally. No certification, payout or publication granted.</p>}
 </>}
 <p role="status">{status}</p><p>Original symbolic models and reading prompts, not verified ancient architecture or generated Bible verses.</p>
 </section>
}
