import {useEffect,useRef,useState} from 'react';
import QuantumHoloQphPad from './QuantumHoloQphPad';
import QPHIntentStudio from './QPHIntentStudio';
import {applyHoloQphKey} from '../lib/qph/holoInput';
import {createWorkspace,importWorkspace,exportWorkspace,addWorkspaceFile,updateWorkspaceFile,runWorkspaceFile,type QuantumIDEProject} from '../lib/qph/quantumIDE';
const control={minHeight:48,padding:10,borderRadius:8,touchAction:'manipulation'} as const;
export default function QuantumBrowserIDE(){
 const [project,setProject]=useState(createWorkspace);
 const [name,setName]=useState('main.qph');
 const [newName,setNewName]=useState('');
 const [output,setOutput]=useState<string|null>(null);
 const [error,setError]=useState('');
 const [url,setUrl]=useState('');
 const version=useRef(0);
 const editor=useRef<HTMLTextAreaElement>(null);
 const active=project.files.find(f=>f.name===name)??project.files[0];
 const change=(p:QuantumIDEProject)=>{version.current++;setProject(p);setOutput(null);setError('')};
 useEffect(()=>{const u=URL.createObjectURL(new Blob([exportWorkspace(project)],{type:'application/json'}));setUrl(u);return()=>URL.revokeObjectURL(u)},[project]);
 const load=async(file:File|undefined)=>{
  const ticket=++version.current;
  if(!file)return;
  try{if(file.size>65536)throw Error('File too large');const p=importWorkspace(await file.text());if(version.current===ticket){change(p);setName(p.entry)}}
  catch{if(version.current===ticket)setError('Invalid or oversized QPH workspace. Existing files preserved.')}
 };
 const run=()=>{try{const r=runWorkspaceFile(project,active.name);setOutput(r.output.length?r.output.join('\n'):'No output');setError('')}catch{setOutput(null);setError('QPH execution rejected. Check the instruction and operands.')}};
 const holoKey=(key:string)=>{try{const field=editor.current;const next=applyHoloQphKey(active.source,key,field?.selectionStart??active.source.length,field?.selectionEnd??active.source.length);change(updateWorkspaceFile(project,active.name,next.source));requestAnimationFrame(()=>field?.setSelectionRange(next.caret,next.caret))}catch{setError('Input rejected. Check the source and selection limits.')}};
 return <section aria-label="Quantum Browser IDE" style={{display:'grid',gap:12,padding:16,border:'1px solid #7494bb',borderRadius:12,minWidth:0}}>
 <h2>Quantum Cloud IDE — local workspace pilot</h2><p>Build QPH projects directly in your browser. No installation required. This pilot runs only the bounded QPH interpreter; it does not execute JavaScript, shell commands, arbitrary HTML or remote code. Remote cloud compute is not connected.</p>
 <p>Session-only workspace. Export a backup before refreshing or closing this page. Import replaces the current project.</p>
 <label htmlFor="qide-project">Project title</label><input id="qide-project" value={project.title} readOnly style={control}/>
 <label htmlFor="qide-file">Open source file</label><select id="qide-file" value={active.name} style={control} onChange={e=>{setName(e.target.value);setOutput(null);setError('')}}>{project.files.map(f=><option key={f.name}>{f.name}</option>)}</select>
 <label htmlFor="qide-new">New filename (example: lesson.qph)</label><input id="qide-new" style={control} maxLength={44} value={newName} onChange={e=>setNewName(e.target.value)}/>
 <button type="button" style={control} disabled={project.files.length>=8} onClick={()=>{try{const p=addWorkspaceFile(project,newName.trim());change(p);setName(p.entry);setNewName('')}catch{setError('Use a unique .qph filename beginning with an English letter. Maximum eight files.')}}}>Add source file</button>
 <label htmlFor="qide-code">Source editor</label><textarea ref={editor} id="qide-code" dir="ltr" rows={9} maxLength={8192} value={active.source} style={{width:'100%',boxSizing:'border-box',fontFamily:'monospace',fontSize:18}} onChange={e=>{try{change(updateWorkspaceFile(project,active.name,e.target.value))}catch{setError('Source limit exceeded. Last valid source preserved.')}}}/>
 <div style={{display:'flex',flexWrap:'wrap',gap:8}}>{['𐤀','𐤁','𐤂'].map((c,i)=><button type="button" key={c} style={control} aria-label={'Append IDE '+['LET','ADD','PRINT'][i]} onClick={()=>{try{change(updateWorkspaceFile(project,active.name,active.source+'\n'+c+' '))}catch{setError('Source limit exceeded.')}}}>{c} {['LET','ADD','PRINT'][i]}</button>)}</div>
 <QuantumHoloQphPad onKey={holoKey} onRun={run}/>
 <QPHIntentStudio onLoad={source=>{try{change(updateWorkspaceFile(project,active.name,source))}catch{setError('Generated source exceeds workspace limits. Existing source preserved.')}}}/>
 <button type="button" style={control} onClick={run}>Run active file</button>
 {output!==null&&<pre role="status" aria-label="IDE output">{output}</pre>}
 {error&&<p role="alert">{error}</p>}
 {url&&<a href={url} download="quantum-qph-project.json" style={{color:'#a8dcff'}}>Export project files</a>}
 <label htmlFor="qide-import">Import a saved QPH project</label><input id="qide-import" type="file" accept=".json,application/json" onChange={e=>{const file=e.currentTarget.files?.[0];if(file&&window.confirm('Replace current workspace with imported project? Export a backup first.'))void load(file);e.currentTarget.value=''}}/>
 <p>Each source file runs independently. Module imports, cross-file linking, cloud synchronization and shared workspaces are not available in this pilot.</p>
 </section>
}
