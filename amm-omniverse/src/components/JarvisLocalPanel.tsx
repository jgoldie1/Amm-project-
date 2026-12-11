import {useEffect, useRef, useState} from 'react'
import type {CSSProperties} from 'react'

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

const destinations = [
  {command:'open streetverse',name:'StreetVerse Safe Mode',url:'/streetverse?safe=1'},
  {command:'open world builder',name:'StreetVerse Global Builder',url:'/streetverse/global-builder'},
  {command:'open stubbs ai',name:'Stubbs AI Business OS',url:'/business-os'},
  {command:'open aria',name:'ARIA',url:'/holohuman.html?mode=holographic'},
  {command:'open nova',name:'NOVA',url:'/holohuman.html?mode=holographic&guide=nova'},
  {command:'open holo lab',name:'Holo Lab',url:'/holo-lab'},
  {command:'open live',name:'HoloLIVE',url:'/live'},
  {command:'open reels',name:'HoloReels',url:'/reels'},
  {command:'open holo drama',name:'Holo Drama',url:'/holo-drama'},
  {command:'open business directory',name:'Business Directory',url:'/business'},
  {command:'open meet the stubbs',name:'Meet the Stubbs',url:'/streetverse/meet-the-stubbs'},
  {command:'open twin world',name:'StreetVerse Twin World',url:'/streetverse/twin-world'},
  {command:'open chicago atlas',name:'Chicago 77 Atlas',url:'/chicago77'},
  {command:'open xr',name:'HoloLab XR',url:'/xr'},
  {command:'open construct',name:'SECS Construct',url:'/secs-construct'},
] as const

export default function JarvisLocalPanel() {
  const [input,setInput] = useState('')
  const [reply,setReply] = useState('Jarvis is ready. Try “open StreetVerse” or “open World Builder.”')
  const [status,setStatus] = useState('')
  const [destination,setDestination] = useState<(typeof destinations)[number]>()
  const [listening,setListening] = useState(false)
  const [localVoiceInput] = useState(()=>Boolean(localRecognitionConstructor()))
  const recognition = useRef<Recognition>()
  const spoken = useRef<SpeechSynthesisUtterance>()

  useEffect(()=>()=> {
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
    const target=destinations.find(item=>item.command===command.replace(/^open (?:holographic )?(?:meta|holo) ?human$/, 'open aria'))
    setDestination(target)
    const response=target ? `I found ${target.name}. Use the link below to open it.`
      : 'Try one of the local commands listed below. Jarvis only opens approved destinations.'
    setReply(response)
    speak(response)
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
    <h2 style={{marginTop:0}}>Jarvis Local</h2>
    <p>Talk or type to open TRYAMM tools. Jarvis handles these commands on this device.</p>
    <details style={{marginBottom:12}}><summary>Available local commands</summary><div style={{display:'flex',flexWrap:'wrap',gap:8,marginTop:8}}>{destinations.map(item=><button type="button" key={item.command} style={button} disabled={listening} onClick={()=>runCommand(item.command)}>{item.name}</button>)}</div></details>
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
        placeholder="Open StreetVerse" style={{...button,textAlign:'left',flex:'1 1 180px',minWidth:0}}/>
      <button type="submit" style={button} disabled={!input.trim()||listening}>Send</button>
    </form>
  </section>
}

const button:CSSProperties={
  minHeight:48,padding:'4px 12px',border:'1px solid #7ce3ef',borderRadius:8,
  background:'#10283b',color:'#fff',font:'inherit',textAlign:'center',
}
