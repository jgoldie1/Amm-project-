import {selectQuantumLocalVoice,quantumVoiceSettings} from '../runtime/QuantumVoiceLabCore.mjs'
import {boundaryMouthCue,type BoundaryCue} from '../runtime/QuantumFaceSync.mjs'
import {useEffect, useRef, useState} from 'react'

interface Dictation {
  start(): void
  stop(): void
  abort(): void
  onresult: (event: {results: SpeechRecognitionResultList}) => void
  onerror: () => void
  onend: () => void
}

type VoiceWindow = Window & {
  SpeechRecognition?: new () => Dictation
  webkitSpeechRecognition?: new () => Dictation
}

type Props = {
  reply: string
  readOnly?: boolean
  languageTag?: string
  onCaption: (caption: string) => void
  onSpeechCue?: (cue: BoundaryCue|null) => void
  onDictate: (text: string) => void
  onListening: (active: boolean) => void
}

export default function HoloHumanVoice({reply, onCaption, onDictate, onListening,onSpeechCue,readOnly=false,languageTag}: Props) {
  const browser = window as VoiceWindow
  const Recognition = browser.SpeechRecognition || browser.webkitSpeechRecognition
  const mic = useRef<Dictation | null>(null)
  const speech = useRef<SpeechSynthesisUtterance | null>(null)
  const [listening, setListening] = useState(false)
  const [reading, setReading] = useState(false)
  const [status, setStatus] = useState('')
  const [rate,setRate]=useState(1),[pitch,setPitch]=useState(1)
  const synth = window.speechSynthesis

  useEffect(() => {
    function release() {
      const active = mic.current
      mic.current = null
      active?.abort()
      if (speech.current) {
        speech.current = null
        synth.cancel()
      }
      onCaption('')
      onSpeechCue?.(null)
      onListening(false)
      setListening(false)
      setReading(false)
      setStatus('')
    }
    window.addEventListener('pagehide', release)
    return () => {
      window.removeEventListener('pagehide', release)
      release()
    }
  }, [onCaption, onListening, synth,onSpeechCue])

  function mute() {
    if (!speech.current) return
    speech.current = null
    synth.cancel()
    onCaption('')
      onSpeechCue?.(null)
    setReading(false)
    setStatus('Muted')
  }

  function dictate() {
    if (readOnly || !Recognition) return
    if (mic.current) {
      mic.current.stop()
      return
    }
    mute()
    const session = new Recognition()
    mic.current = session
    function finish(message: string) {
      if (session !== mic.current) return
      mic.current = null
      onListening(false)
      setListening(false)
      setStatus(message)
    }
    session.onresult = event => {
      if (session !== mic.current) return
      const text = Array.from(event.results).filter(result => result.isFinal)
        .map(result => result[0].transcript.trim()).join(' ')
      if (text) {
        onDictate(text)
        finish('Review your message before sending.')
        session.abort()
      }
    }
    session.onerror = () => finish('Dictation unavailable. Check microphone access or type.')
    session.onend = () => finish('No speech detected. Try again or type.')
    try {
      onListening(true)
      setListening(true)
      setStatus('Listening…')
      session.start()
    } catch {
      session.onerror()
    }
  }

  function readReply() {
    if (!synth || !reply || reading || listening || speech.current || mic.current) return
    const voices = synth.getVoices().filter(voice => voice.localService)
    const voice = languageTag
      ? selectQuantumLocalVoice(voices,{languageTag,deviceLanguage:navigator.language})
      : selectQuantumLocalVoice(voices,{deviceLanguage:navigator.language})
    if (!voice) {
      setStatus('No matching local voice available. Read the text instead.')
      return
    }
    const line = new SpeechSynthesisUtterance(reply)
    line.voice = voice
    line.lang = voice.lang
    const settings=quantumVoiceSettings(rate,pitch)
    line.rate=settings.rate;line.pitch=settings.pitch
    speech.current = line
    onSpeechCue?.(null)
    // Some local voices only emit start and end events.
    line.onstart = () => {
      if (speech.current === line) onCaption(reply)
    }
    let captionEnd = 0
    line.onboundary = event => {
      const start = event.charIndex
      if (speech.current !== line || mic.current) return
      if(event.name==='word')onSpeechCue?.(boundaryMouthCue(reply,start,event.elapsedTime,performance.now()))
      if (start < captionEnd || start >= reply.length) return
      const lastSpace = reply.lastIndexOf(' ', start + 80)
      captionEnd = start + 80 >= reply.length || lastSpace <= start ? reply.length : lastSpace + 1
      onCaption(reply.slice(start, captionEnd).trim())
    }
    function finish(message: string) {
      if (speech.current !== line) return
      speech.current = null
      setReading(false)
      onCaption('')
      onSpeechCue?.(null)
      setStatus(message)
    }
    line.onpause = () => {if(speech.current===line){onSpeechCue?.(null);onCaption('')}}
    line.onresume = () => {if(speech.current===line)onCaption(reply)}
    line.onend = () => finish('')
    line.onerror = () => finish('Playback unavailable. Read the reply in chat.')
    setReading(true)
    setStatus('Reading reply…')
    try {
      synth.speak(line)
    } catch {
      finish('Playback unavailable. Read the reply in chat.')
    }
  }

  return <div className="host-voice">
    {!readOnly&&<button disabled={!Recognition} aria-pressed={listening} onClick={dictate}>{listening ? 'Stop mic' : reading ? 'Interrupt & talk' : 'Tap to talk'}</button>}
    {readOnly&&languageTag&&<details><summary style={{minHeight:48,cursor:'pointer'}}>Quantum VoiceLab settings</summary><label>Speed {rate.toFixed(1)}<input type="range" min=".5" max="1.5" step=".1" value={rate} disabled={reading} onChange={e=>setRate(Number(e.target.value))}/></label><label>Pitch {pitch.toFixed(1)}<input type="range" min=".5" max="1.5" step=".1" value={pitch} disabled={reading} onChange={e=>setPitch(Number(e.target.value))}/></label></details>}
    <button disabled={!reply || !synth || reading || listening} onClick={readReply}>{languageTag?'Read translation · VoiceLab':'Read reply'}</button>
    <button disabled={!reading} onClick={mute}>Mute</button>
    <small role="status">{status || (readOnly?'Optional local voice playback. No microphone access.':Recognition ? 'Your browser may process dictation online.' : 'Use keyboard dictation or type.')}</small>
  </div>
}
