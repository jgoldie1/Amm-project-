import {useState} from 'react'
import {listCivicStories,startCivicStory,civicStoryView,chooseCivicStory,type CivicState} from '../runtime/streetverseCivicStory.mjs'
const btn={minHeight:48,padding:12,borderRadius:10,border:'1px solid #71b5c7',background:'#153a4b',color:'white',fontSize:16} as const
export default function StreetVerseCivicStories({cityId}:{cityId:string}){
 const [story,setStory]=useState('community-help'),[state,setState]=useState<CivicState|null>(null)
 const view=state?civicStoryView(state):null
 return <section aria-label="Quantum Civic Story Laboratory" style={{display:'grid',gap:12,padding:16,border:'1px solid #497d98',borderRadius:14}}>
 <h2>Quantum Civic Story Laboratory</h2><p>Explore fictional hospital, community police, courtroom and corrections handoffs. No real dispatch, clinical decisions, legal advice or custody authority.</p>
 <label>Fictional civic story <select aria-label="Fictional civic story" style={btn} value={story} onChange={e=>{setStory(e.target.value);setState(null)}}>{listCivicStories().map(s=><option key={s.id} value={s.id}>{s.label}</option>)}</select></label>
 <button style={btn} onClick={()=>setState(startCivicStory(cityId,story))}>START CIVIC STORY</button>
 {view&&<><h3>{view.facility}</h3><p role="status">{view.prompt}</p>{view.choices.map(c=><button style={btn} key={c.id} onClick={()=>setState(s=>s?chooseCivicStory(s,c.id):null)}>{c.label}</button>)}{view.complete&&<p>Story complete. Fictional learning only; no professional certification.</p>}<button style={btn} onClick={()=>setState(null)}>RESET CIVIC STORY</button></>}
 </section>
}
