import {useEffect, useRef, useState} from 'react'

interface Dictation {
  start(): void
  stop(): void
  abort(): void
  onresult: (event: {results: SpeechRecognitionResultList}) => void
  onerror: (event?: {error?: string}) => void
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
  onKeyboardDictation: () => void
}

export default function HoloHumanVoice({reply, onCaption, onDictate, onListening, onKeyboardDictation}: Props) {
  const browser = window as VoiceWindow
  const Recognition = browser.SpeechRecognition || browser.webkitSpeechRecognition
  const mic = useRef<Dictation | null>(null)
  const micTimeout = useRef<number | undefined>(undefined)
  const speech = useRef<SpeechSynthesisUtterance | null>(null)
  const [listening, setListening] = useState(false)
  const [reading, setReading] = useState(false)
  const [status, setStatus] = useState('')
  const synth = window.speechSynthesis

  useEffect(() => {
    function release() {
      const active = mic.current
      mic.current = null
      window.clearTimeout(micTimeout.current)
      active?.abort()
      if (speech.current) {
        speech.current = null
        synth?.cancel()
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
    synth?.cancel()
    onCaption('')
    setReading(false)
    setStatus('Muted')
  }

  function keyboardDictation() {
    const active = mic.current
    mic.current = null
    window.clearTimeout(micTimeout.current)
    active?.abort()
    setListening(false)
    onListening(false)
    setStatus('Tap the microphone on your iPhone keyboard, dictate, then press SEND.')
    onKeyboardDictation()
  }

  function dictate() {
    if (!Recognition) { keyboardDictation(); return }
    if (mic.current) {
      mic.current.stop()
      return
    }
    mute()
    let session: Dictation
    try { session = new Recognition() } catch {
      keyboardDictation()
      return
    }
    mic.current = session
    function finish(message: string) {
      if (session !== mic.current) return
      mic.current = null
      window.clearTimeout(micTimeout.current)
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
    session.onerror = event => finish(event?.error === 'not-allowed' || event?.error === 'service-not-allowed'
      ? 'Microphone permission denied or speech service unavailable. Use Keyboard mic or check Safari microphone settings.'
      : 'Dictation unavailable. Try Keyboard mic instead.')
    session.onend = () => finish('No speech detected. Try Keyboard mic or start again.')
    try {
      onListening(true)
      setListening(true)
      setStatus('Listening…')
      micTimeout.current = window.setTimeout(() => {
        if (mic.current !== session) return
        finish('Microphone timed out. Try Keyboard mic instead.')
        session.abort()
      }, 20000)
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
    // Safari may initially return no voices. Let the browser choose its default.
    // HoloHuman playback may use an online browser voice; JARVIS remains local-only.
    const line = new SpeechSynthesisUtterance(reply)
    if (voice) { line.voice = voice; line.lang = voice.lang }
    else line.lang = navigator.language || 'en-US'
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
    setStatus(voice ? 'Reading reply…' : 'Reading with browser default voice…')
    try {
      synth.speak(line)
    } catch {
      finish('Playback unavailable. Read the reply in chat.')
    }
  }

  return <div className="host-voice">
    <button aria-pressed={listening} onClick={dictate}>{listening ? 'Stop mic' : 'Tap to talk'}</button>
    <button type="button" onClick={keyboardDictation}>Keyboard mic</button>
    <button disabled={!reply || !synth || reading || listening} onClick={readReply}>Read reply</button>
    <button disabled={!reading} onClick={mute}>Mute</button>
    <small role="status">{status || (Recognition ? 'Browser dictation and playback may use online services. Keyboard mic is an alternative.' : 'Tap Keyboard mic and use your keyboard microphone. Browser playback may use online services.')}</small>
  </div>
}
