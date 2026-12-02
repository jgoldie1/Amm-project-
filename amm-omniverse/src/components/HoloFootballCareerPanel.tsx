import {useState} from 'react'
import {newSeason,act,stages,mascots} from '../runtime/holoFootballPlayable.mjs'
const key='tryamm-football-career-v1'
const scenes:Record<string,[string,string[]]>={'locker-room':['Coach: Ready to lead your team?',['team-talk','warmup']],pregame:['Fans: Welcome to game day!',['meet-fans','focus']],match:['Choose your next play.',['run','pass','defend','transform']],halftime:['Coach: Review our strategy or enjoy the show.',['coach-talk','watch-show']],'second-half':['Finish strong.',['run','pass','defend','transform']],interview:['Reporter: What made the difference today?',['credit-team','discuss-training']],'press-conference':['Reporter: What comes next?',['respect-opponent','discuss-season']],'brand-negotiation':['Agent: Demo sponsor offers 100 fictional points for a promotional appearance.',['accept-fictional','decline']],'career-review':['Review your career results.',['finish']]}
export default function HoloFootballCareerPanel(){
 const [s,setS]=useState(()=>newSeason())
 const [history,setHistory]=useState<string[]>([])
 const reset=(mode='traditional',mascot='lion')=>{setS(newSeason(mode,mascot));setHistory([])}
 const [notice,setNotice]=useState('')
 const scene=scenes[stages[s.stage]]
 const button={minHeight:56,padding:12,margin:4}
 return <section aria-label="Football career prototype"><h2>Gridiron Kingdom / Holographic Football</h2><p>Local turn-based prototype. No real payments or 3D gameplay.</p>
 <button style={button} onClick={()=>reset()}>Traditional football</button>
 {Object.keys(mascots).map(m=><button key={m} style={button} onClick={()=>reset('holographic',m)}>Holo {m}</button>)}
 <p aria-live="polite">{s.mode} · {stages[s.stage]} · Score {s.score}–{s.opponent} · Energy {s.energy} · {s.shifted?s.mascot:'athlete'} · Fictional points {s.points}</p>
 <p>{s.done?'Career complete':scene[0]}</p>
 {!s.done&&scene[1].filter(a=>a!=='transform'||s.mode==='holographic').map(a=><button key={a} style={button} onClick={()=>{setS(old=>act(old,a));setHistory(old=>[...old,a])}}>{a.replaceAll('-',' ')}</button>)}
 <button style={button} onClick={()=>{try{localStorage.setItem(key,JSON.stringify({...s,history}));setNotice('Saved locally')}catch{setNotice('Save unavailable')}}}>Save career</button>
 <button style={button} onClick={()=>{try{const v=JSON.parse(localStorage.getItem(key)||'null');if(!v||v.version!==1||!Array.isArray(v.choices))throw Error();let restored=newSeason(v.mode,v.mascot);if(!Array.isArray(v.history)||v.history.length>1000||v.history.some((a:unknown)=>typeof a!=='string'))throw Error();for(const a of v.history)restored=act(restored,a);setS(restored);setHistory(v.history);setNotice('Loaded')}catch{setNotice('No valid replay save')}}}>Load career</button>
 <p role="status">{notice}</p></section>
}
