import {useRef,useState} from 'react'
import {inspectHumanGlb} from './runtime/HoloHumanAssetInspection.mjs'
type Report=ReturnType<typeof inspectHumanGlb>
export default function HoloHumanAssetIntake(){
 const [report,setReport]=useState<Report|null>(null),[status,setStatus]=useState('Select a rights-cleared local GLB to inspect.')
 const epoch=useRef(0)
 async function inspect(file:File|undefined){
  const revision=++epoch.current;setReport(null)
  if(!file){setStatus('No file selected.');return}
  if(!/\.glb$/i.test(file.name)||file.size>32*1024*1024){setStatus('Choose a GLB file no larger than 32 MiB.');return}
  setStatus('Inspecting locally…')
  try{const result=inspectHumanGlb(await file.arrayBuffer());if(epoch.current===revision){setReport(result);setStatus('Structural inventory complete. Rig, motion and facial performance require separate validation.')}}
  catch{if(epoch.current===revision)setStatus('Model inspection failed. Check the GLB format and embedded resources.')}
 }
 return <section aria-label="HoloHuman asset inspection"><h2>Quantum HoloHuman Asset Intake</h2><p>Inspect an authorized Meshy, Blender or native GLB without uploading it. No generation credits are used, and the model is not published or applied to ARIA or NOVA.</p><label>Local character GLB<input type="file" accept=".glb,model/gltf-binary" onChange={e=>void inspect(e.target.files?.[0])}/></label><p role="status">{status}</p>{report&&<><dl><dt>Meshes</dt><dd>{report.meshCount}</dd><dt>Skin bindings</dt><dd>{report.skinBindings}</dd><dt>Referenced skeleton joints</dt><dd>{report.jointCount}</dd><dt>Animation clips declared</dt><dd>{report.clipCount}</dd><dt>Morph targets declared</dt><dd>{report.morphTargetCount}</dd></dl><p>Body rig candidate: {report.bodyRigCandidate?'detected':'not detected'}. Morph target candidate: {report.facialMorphCandidate?'detected; facial mapping not verified':'not detected'}.</p>{report.clipNames.length>0&&<ul>{report.clipNames.map((name:string,i:number)=><li key={i}>{name}</li>)}</ul>}</>}<p>Next review: full glTF validation, skin weights, body motion, facial blendshape mapping, audio-timed visemes, identity consent and mobile performance. Physical holography requires calibrated hardware.</p><div className="controls"><a href="/asset-factory">Open existing asset factory</a><a href="/holo-lab">Open HoloLab display research</a><a href="/xr">Open existing XR lab</a></div></section>
}
