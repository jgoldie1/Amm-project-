import {useEffect, useRef, useState} from 'react'
import type {CSSProperties} from 'react'
import {destinations,resolveJarvisLocalCommand} from '../runtime/JarvisLocalCommands'
import {answerRepairCommand,resolveRepairCommand,repairCommands,parseRepairSnapshot} from '../runtime/JarvisRepairEvidence'
import type {RepairSnapshot} from '../runtime/JarvisRepairEvidence'
import {answerGuardianCommand,guardianGroups,resolveGuardianCommand,parseFounderSnapshot,MAX_FOUNDER_BYTES} from '../runtime/FounderGuardians'
import type {FounderSnapshot} from '../runtime/FounderGuardians'
import {parseHealingEvidence,resolveHealingCommand,answerHealingCommand,healingCommands} from '../runtime/SelfHealingEvidence'
import type {HealingEvidence} from '../runtime/SelfHealingEvidence'
import {parseReleaseObservation,deriveReleaseReport,releaseFactoryCommands,resolveReleaseFactoryCommand,answerReleaseFactoryCommand} from '../runtime/QuantumReleaseFactory'
import type {ReleaseObservation} from '../runtime/QuantumReleaseFactory'
import {deriveMaintenance,maintenanceCommands,resolveMaintenanceCommand,answerMaintenanceCommand} from '../runtime/QuantumAutonomousMaintenance'

type Recognition = {
  processLocally?: boolean
  lang: string
  onresult: ((event: {results: ArrayLike<ArrayLike<{transcript: string}>>}) => void) | null
  onend: (() => void) | null
  onerror: (() => void) | null
  start(): void
  abort(): void
}

function localRecognitionConstructor() {
  const browser=window as Window & {
    SpeechRecognition?: new()=>Recognition
    webkitSpeechRecognition?: new()=>Recognition
  }
  const Recognition=browser.SpeechRecognition ?? browser.webkitSpeechRecognition
  return Recognition && 'processLocally' in Recognition.prototype ? Recognition : undefined
}



export default function JarvisLocalPanel() {
  const [input,setInput] = useState('')
  const [reply,setReply] = useState('Jarvis is ready. Try “open StreetVerse” or “open World Builder.”')
  const [status,setStatus] = useState('')
  const [destination,setDestination] = useState<(typeof destinations)[number]>()
  const [repairSnapshot,setRepairSnapshot]=useState<RepairSnapshot>()
  const [founderSnapshot,setFounderSnapshot]=useState<FounderSnapshot>()
  const [healingEvidence,setHealingEvidence]=useState<HealingEvidence>()
  const [releaseObservation,setReleaseObservation]=useState<ReleaseObservation>()
  const releaseReport=deriveReleaseReport(releaseObservation,founderSnapshot?.observations.candidateSha??releaseObservation?.candidateSha)
  const maintenance=deriveMaintenance(founderSnapshot,repairSnapshot)
  const importVersion=useRef(0)
  const [listening,setListening] = useState(false)
  const [localVoiceInput] = useState(()=>Boolean(localRecognitionConstructor()))
  const recognition = useRef<Recognition>()
  const spoken = useRef<SpeechSynthesisUtterance>()

  useEffect(()=>()=> {
    importVersion.current++
    const active=recognition.current
    if(active){active.onresult=null;active.onerror=null;active.onend=null;active.abort()}
    if(spoken.current)window.speechSynthesis?.cancel()
  },[])

  function speak(text:string) {
    const synth=window.speechSynthesis
    const voices=synth?.getVoices().filter(voice=>voice.localService) ?? []
    const voice=voices.find(voice=>voice.lang.toLowerCase().startsWith('en')) ?? voices[0]
    if(!voice||typeof SpeechSynthesisUtterance==='undefined'){
      setStatus('No on-device voice is available. Jarvis replies are still shown on screen.')
      return
    }
    if(spoken.current)synth.cancel()
    const utterance=new SpeechSynthesisUtterance(text)
    utterance.voice=voice
    utterance.lang=voice.lang
    utterance.onend=()=>{if(spoken.current===utterance)spoken.current=undefined}
    spoken.current=utterance
    synth.speak(utterance)
  }

  function runCommand(text:string) {
    const command=text.trim().toLowerCase().replace(/^jarvis[, ]+/, '').replace(/[.!?]+$/, '')
    if(!command)return
    setInput('')
    setStatus('')
    const factoryCommand=resolveReleaseFactoryCommand(text)
    if(factoryCommand){
      setDestination(undefined)
      const response=answerReleaseFactoryCommand(factoryCommand,deriveReleaseReport(releaseObservation,founderSnapshot?.observations.candidateSha??releaseObservation?.candidateSha))
      setReply(response);speak(response);return
    }
    const healing=resolveHealingCommand(text)
    if(healing){
      setDestination(undefined)
      const response=answerHealingCommand(healing,healingEvidence)
      setReply(response);speak(response);return
    }
    const maintenanceCommand=resolveMaintenanceCommand(text)
    if(maintenanceCommand){
      setDestination(undefined)
      const response=answerMaintenanceCommand(maintenanceCommand,deriveMaintenance(founderSnapshot,repairSnapshot))
      setReply(response);speak(response);return
    }
    const guardian=resolveGuardianCommand(text)
    if(guardian){
      setDestination(undefined)
      const response=answerGuardianCommand(guardian,founderSnapshot,repairSnapshot)
      setReply(response);speak(response);return
    }
    const repairCommand=resolveRepairCommand(text)
    if(repairCommand){
      setDestination(undefined)
      const response=answerRepairCommand(repairCommand,repairSnapshot)
      setReply(response)
      speak(response)
      return
    }
    const target=resolveJarvisLocalCommand(text)
    setDestination(target)
    const response=target ? `I found ${target.name}. Use the link below to open it.`
      : 'Try one of the local commands listed below. Jarvis only opens approved destinations.'
    setReply(response)
    speak(response)
  }

  async function importRepairEvidence(file:File) {
    const version=++importVersion.current
    setDestination(undefined)
    setReply('Reading local evidence snapshot…')
    try{
      if(file.size>MAX_FOUNDER_BYTES)throw new Error('Snapshot too large')
      const raw=await file.text()
      const schema=JSON.parse(raw)?.schema
      if(schema==='tryamm.release-factory-observation.v1'){
        const parsed=parseReleaseObservation(raw)
        if(version!==importVersion.current)return
        setReleaseObservation(parsed);setReply(answerReleaseFactoryCommand('integration status',deriveReleaseReport(parsed,founderSnapshot?.observations.candidateSha??parsed.candidateSha)));return
      }
      if(schema==='tryamm.self-healing.v1'){
        const parsed=parseHealingEvidence(raw)
        if(version!==importVersion.current)return
        setHealingEvidence(parsed);setReply(answerHealingCommand('self healing status',parsed));return
      }
      if(schema==='tryamm.founder-guardians.v1'){
        const founder=parseFounderSnapshot(raw)
        if(version!==importVersion.current)return
        setFounderSnapshot(founder);setRepairSnapshot(founder.repair)
        setReply(answerGuardianCommand('release status',founder));return
      }
      const parsed=parseRepairSnapshot(raw)
      if(version!==importVersion.current)return
      setRepairSnapshot(parsed)
      setFounderSnapshot(undefined)
      setReply(answerRepairCommand('repair status',parsed))
    }catch{
      if(version===importVersion.current){setRepairSnapshot(undefined);setFounderSnapshot(undefined);setHealingEvidence(undefined);setReleaseObservation(undefined);setReply('Invalid evidence snapshot. Download fresh JSON from the local Founder Command Center.')}
    }
  }

  function clearRepairEvidence() {
    importVersion.current++
    setRepairSnapshot(undefined)
    setFounderSnapshot(undefined)
    setHealingEvidence(undefined)
    setReleaseObservation(undefined)
    setDestination(undefined)
    if(spoken.current){window.speechSynthesis?.cancel();spoken.current=undefined}
    setReply('Repair snapshot cleared. No live repair connection is established.')
  }

  function listen() {
    if(recognition.current)return
    const Recognition=localRecognitionConstructor()
    const next=Recognition ? new Recognition() : undefined
    if(!next||!('processLocally' in next)){
      setStatus('On-device speech recognition is unavailable in this browser. Type a command instead.')
      return
    }
    next.processLocally=true
    next.lang='en-US'
    let received=false
    const release=()=>{
      if(recognition.current!==next)return
      recognition.current=undefined
      setListening(false)
    }
    next.onresult=event=>{
      if(recognition.current!==next)return
      const text=event.results[0]?.[0]?.transcript
      if(text){received=true;setInput(text);setStatus('Voice command ready. Press Send to run it.')}
    }
    next.onend=()=>{
      if(recognition.current===next&&!received)setStatus('No command heard. You can try again or type.')
      release()
    }
    next.onerror=()=>{
      if(recognition.current===next)setStatus('On-device listening is unavailable. Check microphone permission or the device language pack, or type instead.')
      release()
    }
    recognition.current=next
    setListening(true)
    setStatus('Listening on this device…')
    try {next.start()} catch {next.onerror()}
  }

  function stopListening(){
    const active=recognition.current
    recognition.current=undefined
    active?.abort()
    setListening(false)
    setStatus('Listening stopped.')
  }

  return <section aria-label="Jarvis Local" style={{padding:16,overflowY:'auto',color:'#e8faff'}}>
    <h2 style={{marginTop:0}}>Founder Command Center</h2>
    <p>Talk or type to open TRYAMM tools and review imported guardian evidence. Commands stay on this device.</p>
    <details style={{marginBottom:12}}><summary>Available local commands</summary><div style={{display:'flex',flexWrap:'wrap',gap:8,marginTop:8}}>{destinations.map(item=><button type="button" key={item.command} style={button} disabled={listening} onClick={()=>runCommand(item.command)}>{item.name}</button>)}</div></details>
    <section aria-label="Quantum Repair evidence" style={{border:'1px solid #375b6c',borderRadius:10,padding:12,marginBottom:12}}>
      <h3 style={{marginTop:0}}>Quantum Repair evidence</h3>
      <p>Import a snapshot from the local dashboard. It is a point-in-time record, not a live or authenticated production check.</p>
      <label style={{display:'block',marginBottom:8}}>Import repair, guardian, self-healing or release observation
        <input type="file" accept=".json,application/json" aria-label="Import repair, guardian, self-healing or release observation" style={{...button,display:'block',maxWidth:'100%',marginTop:4}}
          disabled={listening} onChange={event=>{const file=event.currentTarget.files?.[0];event.currentTarget.value='';if(file)void importRepairEvidence(file)}}/>
      </label>
      {repairSnapshot&&<p>Captured: {new Date(repairSnapshot.capturedAt).toLocaleString()} · {repairSnapshot.status.replace(/_/g,' ')}</p>}
      <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
        {repairCommands.map(item=><button type="button" key={item.command} style={button} disabled={listening} onClick={()=>runCommand(item.command)}>{item.label}</button>)}
        <button type="button" style={button} disabled={listening} onClick={clearRepairEvidence}>Clear snapshot</button>
      </div>
    </section>
    <section aria-label="Quantum Autonomous Maintenance" style={{border:'1px solid #375b6c',borderRadius:10,padding:12,marginBottom:12}}>
      <h3 style={{marginTop:0}}>Quantum Autonomous Maintenance</h3>
      <p role="status">Release HOLD · {maintenance.counts.P0} urgent · {maintenance.counts.P1} high-priority · {maintenance.counts.P2} follow-up</p>
      <p>Observations: {maintenance.observationFreshness.toLowerCase()} · Export: {maintenance.evidenceCapturedAt??'not loaded'}. Imported evidence is not authenticated. No paid builds or release authority.</p>
      <div style={{display:'flex',flexWrap:'wrap',gap:8}}>{maintenanceCommands.map(c=><button key={c} type="button" style={button} disabled={listening} onClick={()=>runCommand(c)}>{c}</button>)}</div>
      <details style={{marginTop:12}}><summary style={{minHeight:48}}>Prioritized maintenance queue ({maintenance.tasks.length})</summary><ol style={{paddingLeft:24}}>{maintenance.tasks.map(t=><li key={t.id} style={{marginBottom:12}}><strong>{t.priority} · {t.title}</strong><div>{t.reason}</div><div>{t.next}</div></li>)}</ol></details>
    </section>
    <section aria-label="Quantum Integration and Release Factory" style={{border:'1px solid #375b6c',borderRadius:10,padding:12,marginBottom:12}}>
      <h3 style={{marginTop:0}}>Quantum Integration &amp; Release Factory</h3>
      <p role="status">Release HOLD · {releaseReport.gates.filter(g=>g.state==='REPORTED_PASS').length}/{releaseReport.gates.length} gates reported pass</p>
      <p>Imported observation: {releaseReport.capturedAt??'not loaded'} · {releaseReport.revisionMatch?'Selected evidence revision matches':'No selected revision match'}. No independent production approval.</p>
      <p style={{overflowWrap:'anywhere'}}>Observed candidate: {releaseReport.candidateSha??'unknown'}</p>
      <div style={{display:'flex',flexWrap:'wrap',gap:8}}>{releaseFactoryCommands.map(c=><button key={c} style={button} type="button" disabled={listening} onClick={()=>runCommand(c)}>{c}</button>)}</div>
      <details style={{marginTop:12}}><summary style={{minHeight:48}}>Revision-specific release checklist</summary><ul style={{paddingLeft:24}}>{releaseReport.gates.map(g=><li key={g.name} style={{marginBottom:10}}><strong>{g.name} · {g.state.replace(/_/g,' ')}</strong><div>{g.detail}</div></li>)}</ul>{releaseReport.historicalBranches.map(b=><p key={b.pr}>PR #{b.pr}: {b.successfulRuns}/{b.workflowRuns} historical successful runs. Not certification for a different revision.</p>)}</details>
    </section>
    <section aria-label="Self-Healing Engineering" style={{border:'1px solid #375b6c',borderRadius:10,padding:12,marginBottom:12}}>
      <h3 style={{marginTop:0}}>Quantum Self-Healing Engineering</h3>
      <p>{healingEvidence?answerHealingCommand('self healing status',healingEvidence):'Import the local self-healing report to review the bounded repair rehearsal.'}</p>
      <div style={{display:'flex',flexWrap:'wrap',gap:8}}>{healingCommands.map(c=><button key={c} style={button} type="button" disabled={listening} onClick={()=>runCommand(c)}>{c}</button>)}</div>
    </section>
    <section aria-label="Founder Guardians" style={{border:'1px solid #375b6c',borderRadius:10,padding:12,marginBottom:12}}>
      <h3 style={{marginTop:0}}>Jarvis · Ultron engineering mode</h3>
      <p>15 guardian voice or text commands. Use either name, for example “Ultron, budget status.” No new permissions.</p>
      {guardianGroups.map(g=><details key={g.name} style={{marginBottom:8}}><summary style={{minHeight:48,display:'flex',alignItems:'center'}}>{g.name}</summary><div style={{display:'flex',flexWrap:'wrap',gap:8}}>{g.commands.map(c=><button type="button" key={c} style={button} disabled={listening} onClick={()=>runCommand(c)}>{c}</button>)}</div></details>)}
    </section>
    <div role="status" style={{padding:12,border:'1px solid #375b6c',borderRadius:10}}>{reply}</div>
    {destination&&<a href={destination.url} style={{...button,display:'inline-grid',placeItems:'center',marginTop:8}}>{destination.name}</a>}
    <div style={{display:'flex',gap:8,flexWrap:'wrap',margin:'12px 0'}}>
      <button type="button" style={button} disabled={!localVoiceInput} onClick={listening?stopListening:listen}>{listening?'Stop listening':'Talk to Jarvis'}</button>
      <button type="button" style={button} disabled={listening} onClick={()=>speak(reply)}>Read reply aloud</button>
    </div>
    {!localVoiceInput&&<p>On-device microphone input is unavailable in this browser. You can type a command below.</p>}
    {status&&<p role="status">{status}</p>}
    <form onSubmit={event=>{event.preventDefault();runCommand(input)}} style={{display:'flex',flexWrap:'wrap',gap:8}}>
      <input aria-label="Jarvis command" value={input} maxLength={160} onChange={event=>setInput(event.target.value)}
        placeholder="Ultron, budget status" style={{...button,textAlign:'left',flex:'1 1 180px',minWidth:0}}/>
      <button type="submit" style={button} disabled={!input.trim()||listening}>Send</button>
    </form>
  </section>
}

const button:CSSProperties={
  minHeight:48,padding:'4px 12px',border:'1px solid #7ce3ef',borderRadius:8,
  background:'#10283b',color:'#fff',font:'inherit',textAlign:'center',
}
