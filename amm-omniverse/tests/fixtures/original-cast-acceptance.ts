import * as T from 'three'
import {loadRecoveredPlayable} from '../../src/runtime/StreetVerseRecoveredPlayableRuntime'
import {loadPlayer} from '../../src/runtime/DistrictCast.mjs'
type Id='bj-stubbs'|'jacobie-stubbs'|'lateasia-monroe'
const canvas=document.querySelector<HTMLCanvasElement>('#view')!
let lastError=''
window.addEventListener('tryamm:streetverse-recovered-playable-error',e=>{lastError=String((e as CustomEvent).detail?.reason??'error')})
function pose(root:T.Object3D){
 root.updateMatrixWorld(true)
 const values:number[]=[]
 root.traverse(n=>{
  if(n instanceof T.Bone)values.push(...n.position.toArray(),...n.quaternion.toArray(),...n.scale.toArray())
  if(n instanceof T.SkinnedMesh){n.skeleton.update();values.push(...n.skeleton.boneMatrices)}
 })
 return values
}
async function run(id:Id){
 lastError=''
 const actor=id==='bj-stubbs'?await loadPlayer(id):await loadRecoveredPlayable(id)
 if(!actor)return {id,loaded:false,error:lastError}
 const root=id==='bj-stubbs'?(actor as Awaited<ReturnType<typeof loadPlayer>>).root:(actor as NonNullable<Awaited<ReturnType<typeof loadRecoveredPlayable>>>).object
 const renderer=new T.WebGLRenderer({canvas,antialias:false,preserveDrawingBuffer:true})
 renderer.setSize(300,320,false)
 const scene=new T.Scene();scene.background=new T.Color(0x101b26)
 const camera=new T.PerspectiveCamera(45,300/320,.01,50)
 camera.position.set(2.0,1.3,3.4);camera.lookAt(0,.9,0)
 scene.add(new T.HemisphereLight(0xffffff,0x666677,2.6))
 const light=new T.DirectionalLight(0xffffff,2.1);light.position.set(3,4,5);scene.add(light,root)
 const initial=pose(root)
 const start=performance.now()
 for(let i=1;i<=30;i++){
  if(id==='bj-stubbs')(actor as Awaited<ReturnType<typeof loadPlayer>>).animate(.05,true)
  else (actor as NonNullable<Awaited<ReturnType<typeof loadRecoveredPlayable>>>).tick(start+i*50,{moving:true})
 }
 const current=pose(root)
 renderer.render(scene,camera)
 const gl=renderer.getContext(),rgba=new Uint8Array(300*320*4)
 gl.readPixels(0,0,300,320,gl.RGBA,gl.UNSIGNED_BYTE,rgba)
 const bg=[rgba[0],rgba[1],rgba[2]]
 let foreground=0
 for(let i=0;i<rgba.length;i+=4)if(Math.abs(rgba[i]-bg[0])+Math.abs(rgba[i+1]-bg[1])+Math.abs(rgba[i+2]-bg[2])>12)foreground++
 let meshes=0,bones=0,texturedMeshes=0
 root.traverse(n=>{if(n instanceof T.SkinnedMesh)meshes++;if(n instanceof T.Bone)bones++;if(n instanceof T.Mesh&&(Array.isArray(n.material)?n.material:[n.material]).some(m=>m instanceof T.MeshStandardMaterial&&m.map?.image?.width>1))texturedMeshes++})
 const result={id,loaded:true,source:id==='bj-stubbs'?'district-loader':root.userData.source,
  originalManifestMatched:id==='bj-stubbs'||root.userData.originalManifestMatched===true,
  meshes,bones,texturedMeshes,foregroundPixels:foreground,poseChanged:initial.length>0&&current.length===initial.length&&current.every(Number.isFinite)&&current.some((v,i)=>Math.abs(v-initial[i])>1e-5),clipCount:id==='bj-stubbs'?null:root.userData.clipCount,
  likenessVerified:false,physicalDevice:false}
 actor.dispose();renderer.dispose();return result
}
Object.assign(window,{runCastAcceptance:run})
