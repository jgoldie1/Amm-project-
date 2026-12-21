import {useLayoutEffect, useRef, type ReactNode} from 'react'

// The browser's modal layer keeps game controls inert regardless of HUD z-index.
export default function ServiceDialog({label, dismiss, children}: {
  label: string
  dismiss: () => void
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const dialog = ref.current!
    const previous = document.activeElement
    dialog.showModal()
    return () => {
      dialog.close()
      if (previous instanceof HTMLElement && previous.isConnected) {
        previous.focus({preventScroll:true})
      }
    }
  }, [])
  return <dialog ref={ref} aria-label={label} aria-modal="true"
    onCancel={event => { event.preventDefault(); dismiss() }}
    style={{position:'fixed',inset:0,margin:0,padding:0,border:0,width:'100%',height:'100%',
      maxWidth:'none',maxHeight:'none',background:'transparent',overflow:'hidden'}}>
    {children}
  </dialog>
}
