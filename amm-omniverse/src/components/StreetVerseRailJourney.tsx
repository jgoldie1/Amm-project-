import {useEffect,useRef,useState} from 'react'
import {advance,hubs,lines,lower,start} from '../runtime/StreetVerseRailJourney'
const palette:Record<string,string>={blue:'#008bc9',red:'#ce163e',green:'#138156',purple:'#663998',yellow:'#ebc22c',brown:'#87523b',orange:'#ed7429',pink:'#dc65a8'}
const encounters=[
 ['Trouble in the next car','A rider offers drugs for sale. Another passenger asks for help.','Move away and alert the operator','Tell the rider to stop','You alerted the operator without escalating the situation.'],
 ['Keep the aisle clear','A wheelchair user needs room at the door.','Make space and ask if help is wanted','Move their chair without asking','The rider chose how to board.'],
 ['Lost backpack','A student steps off and leaves a bag on the seat.','Tell the operator the car and stop','Search the bag for a name','The operator arranged a lost-property handoff.']
]
function Station({color,stop,inside,subway,moving,gate}:{color:string;stop:string;inside:boolean;subway:boolean;moving:boolean;gate:boolean}){
 return <svg aria-hidden="true" viewBox="0 0 420 145" width="100%" style={{display:'block',maxHeight:'23dvh',background:subway?'#232d38':'#7db0c6'}}>
 <g className={moving?'sv-track':''}>{Array.from({length:18},(_,i)=><rect key={i} x={i*40-90} y={subway?0:20+i%4*10} width={subway?10:37} height="115" fill={i%2?'#41596c':'#334b62'}/>)}</g>
 <path d="M0 103H420V145H0Z" fill="#9eacb4"/><path d="M0 111H420" stroke="#fed063" strokeWidth="5" strokeDasharray="3 2"/>
 {inside?<><path fill="#c6d0d4" fillRule="evenodd" d="M0 0H420V145H0Z M34 35H178V92H34Z M242 35H386V92H242Z"/>
 {[24,245].map(x=><g key={x}><rect x={x} y="99" width="151" height="39" rx="7" fill={color}/><path d={'M'+(x+32)+' 15V145'} stroke="#eaf4f6" strokeWidth="6"/></g>)}
 <path d="M0 8H420" stroke="#faffef" strokeWidth="8"/></>:<>
 <rect x="8" y="26" width="404" height="78" fill="#c4cdd1" rx="9"/>
 <rect x="8" y="83" width="404" height="9" fill={color}/>
 {[18,76,263,321].map(x=><rect key={x} x={x} y="42" width="51" height="32" rx="4" fill="#172f43"/>)}
 <rect x="150" y="35" width="91" height="69" fill="#182330"/><path d="M151 103V34H242V103" fill="none" stroke="#eef5f6" strokeWidth="4"/>
 <path d="M0 0H420V18H0Z M101 18V124 M317 18V124" stroke="#293c45" strokeWidth="8" fill="#293c45"/></>}
 <rect x="108" y="4" width="205" height="24" rx="3" fill="#091622"/><circle cx="123" cy="16" r="7" fill={color}/><text x="139" y="21" fill="white" fontSize="14" fontWeight="700">{stop}</text>
 {gate&&<>{[36,143,343].map(x=><g key={x}><rect x={x} y="69" width="30" height="75" rx="5" fill="#495b67"/><rect x={x+4} y="74" width="22" height="14" fill="#8fe5c1"/></g>)}<path d="M66 100H144M66 100L110 141" stroke="#e4eeee" strokeWidth="6"/><rect x="173" y="88" width="169" height="49" fill="#223e58"/><text x="197" y="119" fill="white" fontSize="17">♿ Wide gate</text></>}
 </svg>
}
export default function RailJourney({close}:{close:()=>void}){
 const dialog=useRef<HTMLDialogElement>(null)
 const [r,set]=useState(start),[choice,choose]=useState(''),[notice,say]=useState(''),[answered,answer]=useState(false)
 const [lift,setLift]=useState('')
 const [blocked,block]=useState(false)
 const line=lines.find(l=>l.id===r.line)!,phase=r.phase
 const liftTo=(id:string)=>{
   setLift(id)
 }
 const incident=encounters[r.rides%encounters.length]
 const send=(kind:string,detail:object)=>window.dispatchEvent(new CustomEvent('tryamm:'+kind,{detail:{...detail,source:'streetverse-rail-simulation'}}))
 const go=(action:string,value='')=>{
   const n=advance(r,action,value)
   if(n===r)return
   setLift('');set(n);choose('');say('');answer(false)
   if(action==='board')send('transit-announcement',{station:n.stop,lineId:n.line,text:'Boarded for '+n.destination})
   if(action==='transfer')send('transit-announcement',{lineId:n.line,station:n.stop,text:'Transfer to '+n.line})
 }
 useEffect(()=>{const d=dialog.current!;d.showModal();return()=>d.close()},[])
 useEffect(()=>{
   const stop=()=>block(true),resume=()=>block(false)
   window.addEventListener('tryamm:transit-emergency-stop',stop);window.addEventListener('tryamm:transit-network-restored',resume)
   return()=>{window.removeEventListener('tryamm:transit-emergency-stop',stop);window.removeEventListener('tryamm:transit-network-restored',resume)}
 },[])
 useEffect(()=>{
   dialog.current?.scrollTo(0,0)
   if(r.paid)send('l-train-state',{lineId:r.line,station:r.stop,speed:phase==='moving'&&!blocked?7:0,distanceToStation:phase==='moving'?100:0,doorsOpen:['platform','car','arrival'].includes(phase),disabled:blocked,onboard:['moving','car','arrival'].includes(phase)?1:0})
   if(phase!=='moving'||blocked)return
   const id=window.setTimeout(()=>set(old=>advance(old,'arrive')),4000)
   return()=>clearTimeout(id)
 },[r,blocked])
 useEffect(()=>{dialog.current?.scrollTo(0,0)},[choice,lift])
 const btn=(text:string,click:()=>void,key=text)=><button key={key} type="button" onClick={click}>{text}</button>
 return <dialog ref={dialog} className="sv-rail" aria-label="Chicago rail simulation" onCancel={e=>{e.preventDefault();close()}}>
 <style>{`.sv-rail{background:#091923;color:#f6fbff;border:1px solid #456171;border-radius:20px;padding:0;width:min(96vw,480px);max-height:92dvh;overflow:auto;font:16px/1.4 system-ui;text-align:left;overscroll-behavior:contain}.sv-rail::backdrop{background:#020d16ee}.sv-rail main{padding:16px;display:grid;gap:10px}.sv-rail button{min-height:49px;padding:11px;border:1px solid #528493;border-radius:12px;color:#fff;background:#12384a;text-align:left;font:600 16px/1.25 system-ui;cursor:pointer}.sv-rail h2,.sv-rail p{margin:0}.sv-rail small{color:#a8ced9}.sv-rail header{position:sticky;top:0;background:#091923;padding:9px 14px;display:flex;align-items:center;justify-content:space-between;z-index:2}.sv-rail button:focus-visible{outline:3px solid gold}.sv-rail button:active{background:#20675f}.sv-rail details{padding:9px}.sv-rail summary{cursor:pointer;min-height:44px}@keyframes svRailSlide{to{transform:translateX(-80px)}}@media(prefers-reduced-motion:no-preference){.sv-track{animation:svRailSlide .55s linear infinite}}`}</style>
 <header><b>STREETVERSE / L</b>{btn('Close ride',close)}</header>
 <Station color={palette[r.line]} stop={phase==='moving'?r.destination:r.stop} inside={['moving','car','arrival'].includes(phase)} subway={lower(r.line,r.stop)} moving={!blocked&&phase==='moving'} gate={phase==='gate'||phase==='street'}/>
 <main>
 <small>Chicago simulation · {r.rides} rides · {r.transfers} transfers</small>
 <h2 aria-live="polite">{phase==='moving'?'Next · '+r.destination:r.stop}</h2>
 {blocked&&<p role="alert">Service paused. Wait for clearance or close the ride.</p>}
 {lift&&<><strong>Elevator · {r.stop}</strong><p>Choose a floor. The doors stay open until you choose.</p>
 {btn(lift==='entry'?'Concourse · Fare gates':(lower(lift,r.stop)?'Subway ↓ ':'Platform ↑ ')+lift.toUpperCase(),()=>go(lift==='entry'?'enter':'transfer',lift))}
 {btn('Stay on this floor',()=>setLift(''))}</>}
 {!lift&&phase==='street'&&<>
 <p>Start at Clark/Lake. Transfer from the elevated trains to the Blue Line subway without leaving the paid area.</p>
 {btn('♿ Take the elevator to the gates',()=>liftTo('entry'))}
 {btn('Use the stairs',()=>go('enter','stairs'))}
 <small>State/Lake elevated is closed for reconstruction. Use Washington/Wabash for the Red Line at Lake. Simplified game routes only.</small></>}
 {phase==='gate'&&<><p>Tap your free game pass. No real fare is charged.</p>{btn(r.stepFree?'Tap pass · Open wide gate':'Tap pass · Turn the turnstile',()=>go('tap'))}</>}
 {!lift&&phase==='platform'&&<>
 <strong style={{borderLeft:'8px solid '+palette[r.line],paddingLeft:10}}>{line.name} · {lower(r.line,r.stop)?'Subway':'Platform'}</strong>
 {!choice&&<>
 <p>Change lines or choose a destination below.</p>
 {r.stop==='LAKE'&&btn('Street transfer · Walk to Washington/Wabash',()=>go('walk'))}
 {r.stop==='WASHINGTON/WABASH'&&btn('Street transfer · Walk to Lake Red Line',()=>go('walk'))}
 {(hubs[r.stop]||[]).filter(id=>id!==r.line).map(id=>btn('Transfer · '+(id==='purple'?'Purple Express':id.toUpperCase())+(lower(id,r.stop)?' ↓':' ↑'),()=>choose(id),id))}
 <strong>Board {line.name}</strong>
 {!blocked&&line.stops.filter(s=>s!==r.stop).map(s=>btn('Ride to '+s,()=>go('board',s)))}
 {btn('Leave station',()=>go('exit'))}</>}
 {choice&&<><p>Follow signs to {choice.toUpperCase()}. Your pass stays valid.</p>
 {btn('♿ Elevator to '+(lower(choice,r.stop)?'subway':'platform'),()=>liftTo(choice))}
 {btn('Stairs to platform',()=>go('transfer',choice))}
 {btn('Back',()=>choose(''))}</>}</>}
 {phase==='car'&&<><strong>{incident[0]}</strong><p>{incident[1]}</p>
 {!answered&&<>{btn(incident[2],()=>{answer(true);say(incident[4]);send('streetverse-mission-start',{missionId:'train-'+r.rides,title:incident[0],world:'rail'});send('streetverse-mission-complete',{missionId:'train-'+r.rides,title:incident[0],world:'rail',xp:0})})}{btn(incident[3],()=>say('Try again. Keep your distance and respect the passenger’s choice.'))}</>}
 {notice&&<p role="status">{notice}</p>}
 {!blocked&&btn((answered?'Depart':'Skip incident and depart')+' · '+r.destination,()=>go('depart'))}</>}
 {phase==='moving'&&<p>Doors closed · {line.name} · Hold the handrail.</p>}
 {phase==='arrival'&&btn('Doors open · Step onto platform',()=>go('alight'))}
 {phase==='out'&&<><p>You left through the accessible exit. Closing the simulation returns you to your original street position.</p>{btn('Return to street',close)}{btn('Start again',()=>set(start))}</>}
 <details><summary>View connections</summary>{Object.entries(hubs).map(([station,ids])=><p key={station}><b>{station}</b> · {ids.join(' · ')}</p>)}<small>Selected stops only. Purple Express and other services are simplified. No live schedules or elevator status. Street transfers use a fictional game pass.</small></details>
 </main></dialog>
}
