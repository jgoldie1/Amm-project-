import {useEffect, useRef} from 'react'
import type {CSSProperties} from 'react'

export default function StreetVerseGraphicsRecovery({onClose}: {onClose: () => void}) {
  const play = useRef<HTMLAnchorElement>(null)
  const safeUrl = new URL(window.location.href)
  safeUrl.searchParams.set('safe', '1')
  for (const key of ['core', 'full', 'graphics']) safeUrl.searchParams.delete(key)

  useEffect(() => {play.current?.focus()}, [])

  return <section aria-labelledby="streetverse-graphics-title" style={{
    position:'fixed',left:'50%',transform:'translateX(-50%)',top:'max(12px, env(safe-area-inset-top))',
    width:'min(92vw, 400px)',boxSizing:'border-box',maxHeight:'85dvh',overflowY:'auto',
    zIndex:2147483600,background:'#071827',color:'#fff',padding:16,gap:10,display:'grid',
    border:'1px solid #69d7ee',borderRadius:16,boxShadow:'0 10px 28px #0009',fontFamily:'system-ui',
  }}>
    <h2 id="streetverse-graphics-title" style={{margin:0,fontSize:20}}>StreetVerse graphics paused</h2>
    <p role="alert" style={{margin:0}}>3D graphics are unavailable. Open Safe Mode to keep playing in Chicago.</p>
    <a ref={play} href={safeUrl.href} style={{...action,display:'grid',placeItems:'center',background:'#246b50'}}>
      Play in Safe Mode
    </a>
    <button type="button" style={action} onClick={()=>{
      try {localStorage.setItem('tryamm:streetverse:graphics-mode','lite')} catch {}
      window.location.reload()
    }}>Retry lightweight 3D</button>
    <button type="button" style={action} onClick={onClose}>Exit to TRYAMM Home</button>
  </section>
}

const action: CSSProperties = {
  minHeight:48,border:'1px solid #80b9c8',borderRadius:10,background:'#143148',color:'#fff',
  font:'700 15px system-ui',textAlign:'center',textDecoration:'none',paddingInline:8,
}
