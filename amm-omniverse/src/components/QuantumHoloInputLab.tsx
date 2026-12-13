import {useRef,useState} from 'react';
import QuantumHoloQphPad from './QuantumHoloQphPad';
import {applyHoloQphKey} from '../lib/qph/holoInput';
import {runQPH} from '../lib/qph/qph-interpreter.mjs';
export default function QuantumHoloInputLab(){
 const [source,setSource]=useState('𐤂 42');
 const [output,setOutput]=useState<string|null>(null);
 const [error,setError]=useState('');
 const editor=useRef<HTMLTextAreaElement>(null);
 const update=(value:string)=>{setSource(value);setOutput(null);setError('')};
 const key=(id:string)=>{try{const field=editor.current,r=applyHoloQphKey(source,id,field?.selectionStart??source.length,field?.selectionEnd??source.length);update(r.source);requestAnimationFrame(()=>field?.setSelectionRange(r.caret,r.caret))}catch{setError('Input rejected. Check the source limits.')}};
 const run=()=>{try{setOutput(runQPH(source).output.join('\n')||'No output');setError('')}catch{setOutput(null);setError('QPH execution rejected. Check the instructions.')}};
 return <section aria-label="One-hand holographic input lab" style={{display:'grid',gap:10,padding:16,border:'1px solid #4fe3ff55',borderRadius:12}}>
 <h2>Quantum One-Hand Holographic Input Lab</h2>
 <p>Practice seated with either hand using touch or a standard pointer. This is a screen-based preview, not an optical hologram or active headset input session.</p>
 <label htmlFor="holo-lab-qph">QPH practice editor</label><textarea ref={editor} id="holo-lab-qph" dir="ltr" rows={4} maxLength={8192} value={source} onChange={e=>update(e.target.value)} style={{width:'100%',boxSizing:'border-box',fontFamily:'monospace',fontSize:18}}/>
 <QuantumHoloQphPad onKey={key} onRun={run}/>
 <button type="button" style={{minHeight:48}} onClick={run}>Run practice code</button>
 {output!==null&&<pre role="status">{output}</pre>}{error&&<p role="alert">{error}</p>}
 <a href="/vibe-code" style={{color:'#a8dcff'}}>Open full QPH Academy and browser IDE</a>
 <a href="/xr" style={{color:'#a8dcff'}}>Open one-hand 3D navigation and XR hand selection</a>
 </section>
}
