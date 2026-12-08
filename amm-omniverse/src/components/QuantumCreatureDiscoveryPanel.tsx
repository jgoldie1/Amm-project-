import {useState} from 'react'
import {HOLO_CREATURES,makeHoloEncounter,materializationCues} from '../game/holographic/HoloCreatureMusicEncounter'
import {CREATURE_DISCOVERY_ZONES,newCreatureJourney,enterDiscoveryZone,scanDiscovery,befriendDiscovery,restoreCreatureJourney,type DiscoveryJourney} from '../game/holographic/QuantumCreatureDiscovery.mjs'
const KEY='tryamm.creature-discovery.preview.v1'
const control:React.CSSProperties={minHeight:48,padding:12,background:'#18364d',color:'#fff',border:'1px solid #80cadc',borderRadius:8,fontWeight:800}
function loadJourney(){try{return restoreCreatureJourney(JSON.parse(localStorage.getItem(KEY)||'null'))}catch{return newCreatureJourney()}}
export default function QuantumCreatureDiscoveryPanel(){
 const [journey,setJourney]=useState(loadJourney)
 const [notice,setNotice]=useState('')
 const zone=CREATURE_DISCOVERY_ZONES.find(z=>z.id===journey.zone)
 const creature=zone?HOLO_CREATURES[zone.creature]:null
 const update=(next:DiscoveryJourney)=>{setJourney(next);try{localStorage.setItem(KEY,JSON.stringify(next));setNotice('Local collection saved.')}catch{setNotice('Storage unavailable. This session is not saved.')}} 
 return <section aria-label="Quantum CreatureVerse discovery" style={{padding:16,border:'1px solid #80cadc',borderRadius:12,marginTop:16}}>
 <h2>Quantum CreatureVerse</h2><p>Explore original virtual destinations, scan fictional signals and befriend companions. Play from home; no GPS or camera needed.</p>
 <p role="status">Companions: {journey.companions.length} / {CREATURE_DISCOVERY_ZONES.length}</p>
 <div style={{display:'grid',gap:8}}>{CREATURE_DISCOVERY_ZONES.map(z=><button key={z.id} style={control} aria-pressed={journey.zone===z.id} onClick={()=>update(enterDiscoveryZone(journey,z.id))}>{z.name}{journey.completed.includes(z.id)?' — discovered':''}</button>)}</div>
 {zone&&<article style={{marginTop:12,padding:12,border:'1px solid #41657c',borderRadius:8}}>
 <h3>{zone.name}</h3><p>{zone.clue}</p>
 {journey.stage==='scan'&&<button style={control} onClick={()=>update(scanDiscovery(journey))}>SCAN FICTIONAL SIGNAL</button>}
 {creature&&journey.stage!=='scan'&&<><div aria-hidden="true" style={{height:100,display:'grid',placeItems:'center',fontSize:56,color:creature.color}}>{creature.category==='guardian'?'♌':creature.category==='music'?'♫':creature.category==='mystery'?'✧':'◈'}</div><h4>{creature.label}</h4><p>{materializationCues(makeHoloEncounter(zone.creature)).map(c=>c.caption).join(' • ')}</p></>}
 {journey.stage==='befriend'&&<button style={control} onClick={()=>update(befriendDiscovery(journey))}>BEFRIEND COMPANION</button>}
 {journey.stage==='completed'&&<p>Companion discovered — local mission complete.</p>}
 </article>}
 <h3>My companion collection</h3><ul>{journey.companions.map(id=><li key={id}>{HOLO_CREATURES[id].label}</li>)}</ul>
 <p aria-live="polite">{notice}</p><p>Local virtual collection only. Real-world discovery, spatial creature rendering, trading, synchronized multiplayer and paid rewards are not enabled.</p>
 </section>
}
