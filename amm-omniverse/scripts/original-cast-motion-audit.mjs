// CPU-only animation sampling of the actual SHA-pinned original GLBs.
// Texture decoder is intentionally stubbed; the separate Chromium fixture
// performs real image decoding and verifies visible animated pixels.
import {readFile,mkdir,writeFile,stat,realpath} from 'node:fs/promises'
import {resolve,dirname,sep} from 'node:path'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Texture,AnimationMixer,LoopOnce} from 'three'
import manifest from '../config/streetverse-original-three-cast-manifest.json' with {type:'json'}
import {matchesOriginalCast} from '../src/runtime/StreetVerseRecoveredAssetPolicy.ts'
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..')
const expected={ 'bj-stubbs':8,'jacobie-stubbs':12,'lateasia-monroe':7 }
const fail=(id,status)=>({id,status,originalManifestMatched:false,bones:0,clips:[],diagnosticClips:0,approximateClips:0,rigReviewRequired:id==='lateasia-monroe'})
export async function auditOriginalMotion(base=root){
 const report={schema:'tryamm.original-cast-motion-audit.v1',capturedAt:new Date().toISOString(),scope:'sha-pinned-cpu-animation-sampling',revision:process.env.GITHUB_SHA??process.env.TRYAMM_LOCAL_TEST_REVISION??null,runOrigin:process.env.GITHUB_ACTIONS==='true'?'github-actions':'local-staged-file-test',textureDecodingVerified:false,physicalDevice:false,productionCertified:false,publishAuthority:false,models:[]}
 for(const entry of manifest.models){
  let model
  try{
   const dir=await realpath(resolve(base,manifest.basePath)),path=await realpath(resolve(dir,entry.filename))
   if(!path.startsWith(dir+sep)||(await stat(path)).size!==entry.sizeBytes){report.models.push(fail(entry.id,'INVALID'));continue}
   const bytes=await readFile(path),buffer=bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)
   if(!await matchesOriginalCast(entry.id,buffer)){report.models.push(fail(entry.id,'INVALID'));continue}
   const loader=new GLTFLoader()
   loader.register(()=>({name:'TRYAMM_CPU_TEXTURE_STUB',loadTexture:()=>Promise.resolve(new Texture())}))
   model=await loader.parseAsync(buffer,'')
   const nodes=[];model.scene.traverse(n=>nodes.push(n))
   const bones=nodes.filter(n=>n.isBone).length,skins=nodes.filter(n=>n.isSkinnedMesh).length
   const values=()=>{model.scene.updateMatrixWorld(true);return nodes.flatMap(n=>[...n.position.toArray(),...n.quaternion.toArray(),...n.scale.toArray(),...(n.morphTargetInfluences??[])])}
   const clips=[]
   for(const clip of model.animations){
    const mixer=new AnimationMixer(model.scene),action=mixer.clipAction(clip);action.setLoop(LoopOnce,1);action.play()
    mixer.setTime(0);const initial=values()
    let finite=initial.every(Number.isFinite)&&clip.tracks.every(t=>Array.from(t.times).every(Number.isFinite)&&Array.from(t.values).every(Number.isFinite)),delta=0
    for(const phase of [.17,.33,.51,.73,.97]){
     mixer.setTime(clip.duration*phase)
     const sample=values();finite&&=sample.length===initial.length&&sample.every(Number.isFinite)
     for(let i=0;i<sample.length;i++)delta=Math.max(delta,Math.abs(sample[i]-initial[i]))
    }
    clips.push({name:clip.name,durationSeconds:Number(clip.duration.toFixed(4)),tracks:clip.tracks.length,finite,poseChanged:finite&&delta>1e-5})
    mixer.stopAllAction();mixer.uncacheRoot(model.scene)
   }
   const status=bones>0&&skins>0&&clips.length===expected[entry.id]&&clips.every(c=>c.finite&&c.poseChanged&&c.durationSeconds>0&&c.tracks>0)?'CPU_MOTION_PASS':'BLOCKED_MOTION'
   report.models.push({id:entry.id,status,originalManifestMatched:true,bones,skinnedMeshes:skins,clips,diagnosticClips:clips.filter(c=>/diagnostic/i.test(c.name)).length,approximateClips:clips.filter(c=>/approx/i.test(c.name)).length,rigReviewRequired:entry.id==='lateasia-monroe'})
  }catch(e){report.models.push(fail(entry.id,e?.code==='ENOENT'?'MISSING':'INVALID'))}
  finally{model?.scene.traverse(n=>{n.geometry?.dispose();n.skeleton?.dispose();for(const mat of [].concat(n.material||[])){for(const value of Object.values(mat))if(value?.isTexture)value.dispose();mat.dispose()}})}
 }
 return report
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 const r=await auditOriginalMotion()
 const out=resolve(process.argv[2]??'acceptance-evidence')
 await mkdir(out,{recursive:true})
 await writeFile(resolve(out,'TRYAMM-Original-Cast-Motion.json'),JSON.stringify(r,null,2)+'\n')
 for(const m of r.models)console.log(m.id,m.status,m.bones+' bones',m.clips.filter(c=>c.poseChanged).length+'/'+m.clips.length+' clips')
 if(r.models.some(m=>m.status!=='CPU_MOTION_PASS'))process.exitCode=1
}
