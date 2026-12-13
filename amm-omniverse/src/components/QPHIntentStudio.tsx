import {useState} from 'react';
import {compileQphIntent} from '../lib/qph/quantumIntentBridge';
const button={minHeight:48,padding:10,borderRadius:8,touchAction:'manipulation'} as const;
export default function QPHIntentStudio({onLoad}:{onLoad:(source:string)=>void}){
 const [instructions,setInstructions]=useState('set price to 20\nadd price and 22 into total\nshow total');
 const [result,setResult]=useState<ReturnType<typeof compileQphIntent>|null>(null);
 const [error,setError]=useState('');
 const [step,setStep]=useState(0);
 const compile=()=>{try{setResult(compileQphIntent(instructions));setStep(0);setError('')}catch(e){setResult(null);setError(e instanceof Error?e.message:'Invalid instructions')}};
 const active=result?.steps[step];
 return <section aria-label="QPH Intent Studio" style={{display:'grid',gap:12,padding:12,border:'1px solid #7494bb',borderRadius:12,minWidth:0}}>
 <h3>QPH Intent Studio — Speak, See, Understand</h3>
 <p>Type or use your device dictation to enter one simple instruction per line. This deterministic translator supports three exact English sentence patterns; it does not use an AI model or request microphone permissions.</p>
 <p>Patterns: set x to 7 · add x and 2 into y · show y. Variable names are case-sensitive.</p>
 <label htmlFor="qph-intent-text">Plain-language instructions</label><textarea id="qph-intent-text" rows={5} maxLength={4096} value={instructions} onChange={e=>{setInstructions(e.target.value);setResult(null);setError('')}} style={{width:'100%',boxSizing:'border-box',fontSize:18}}/>
 <button type="button" style={button} onClick={compile}>Translate and explain</button>
 {error&&<p role="alert">{error}</p>}
 {result&&active&&<div style={{display:'grid',gap:10,minWidth:0}}>
 <p role="status">Output: {result.output.length?result.output.join(', '):'No output'}</p>
 <h4>Paleo-Hebrew QPH</h4><pre aria-label="Generated Paleo QPH" dir="ltr" style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{result.paleo}</pre>
 <h4>Equivalent English QPH</h4><pre aria-label="Generated English QPH" style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{result.english}</pre>
 <h4>Step {step+1} of {result.steps.length}</h4><p>{active.instruction}</p>
 <dl>{active.variables.map(([name,value])=><div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>
 <p>Output so far: {active.output.length?active.output.join(', '):'No output'}</p>
 <div style={{display:'flex',flexWrap:'wrap',gap:8}}><button type="button" style={button} disabled={step===0} onClick={()=>setStep(v=>v-1)}>Previous explanation</button><button type="button" style={button} disabled={step===result.steps.length-1} onClick={()=>setStep(v=>v+1)}>Next explanation</button></div>
 <button type="button" style={button} onClick={()=>{if(window.confirm('Replace the active source file with this generated QPH? Export your current project first.'))onLoad(result.paleo)}}>Load generated QPH into editor</button>
 <p>Local educational preview. No deployment, external action or credential is authorized.</p>
 </div>}
 </section>
}
