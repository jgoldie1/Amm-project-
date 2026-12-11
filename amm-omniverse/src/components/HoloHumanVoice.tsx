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
  onCaption: (caption: string) => void
  onDictate: (text: string) => void
  onListening: (active: boolean) => void
}

export default function HoloHumanVoice({reply, onCaption, onDictate, onListening}: Props) {
  const browser = window as VoiceWindow
  const Recognition = browser.SpeechRecognition || browser.webkitSpeechRecognition
  const mic = useRef<Dictation | null>(null)
  const speech = useRef<SpeechSynthesisUtterance | null>(null)
  const [listening, setListening] = useState(false)
  const [reading, setReading] = useState(false)
  const [status, setStatus] = useState('')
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
  }, [onCaption, onListening, synth])

  function mute() {
    if (!speech.current) return
    speech.current = null
    synth.cancel()
    onCaption('')
    setReading(false)
    setStatus('Muted')
  }

  function dictate() {
    if (!Recognition) return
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
    if (!synth || !reply || reading || listening) return
    const voices = synth.getVoices().filter(voice => voice.localService)
    const voice = voices.find(item => item.lang === navigator.language) ||
      voices.find(item => item.lang.startsWith('en')) || voices[0]
    if (!voice) {
      setStatus('No local voice available. Read the reply in chat.')
      return
    }
    const line = new SpeechSynthesisUtterance(reply)
    line.voice = voice
    line.lang = voice.lang
    speech.current = line
    // Some local voices only emit start and end events.
    line.onstart = () => {
      if (speech.current === line) onCaption(reply)
    }
    let captionEnd = 0
    line.onboundary = event => {
      const start = event.charIndex
      if (speech.current !== line || start < captionEnd || start >= reply.length) return
      const lastSpace = reply.lastIndexOf(' ', start + 80)
      captionEnd = start + 80 >= reply.length || lastSpace <= start ? reply.length : lastSpace + 1
      onCaption(reply.slice(start, captionEnd).trim())
    }
    function finish(message: string) {
      if (speech.current !== line) return
      speech.current = null
      setReading(false)
      onCaption('')
      setStatus(message)
    }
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
    <button disabled={!Recognition} aria-pressed={listening} onClick={dictate}>{listening ? 'Stop mic' : 'Tap to talk'}</button>
    <button disabled={!reply || !synth || reading || listening} onClick={readReply}>Read reply</button>
    <button disabled={!reading} onClick={mute}>Mute</button>
    <small role="status">{status || (Recognition ? 'Your browser may process dictation online.' : 'Use keyboard dictation or type.')}</small>
  </div>
}
