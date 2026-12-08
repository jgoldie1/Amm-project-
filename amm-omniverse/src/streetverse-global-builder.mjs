import {assertGeometryProofQuality} from './data/StreetVerseQualityTarget'
import * as THREE from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
const get=id=>document.getElementById(id)
const cities=new Set(['chicago','tampa','detroit'])
const buttons=['walk','left','right','reset','overview'].map(get)
const setEnabled=enabled=>buttons.forEach(b=>b.disabled=!enabled)
const status=get('status'), viewport=get('viewport'), inspect=get('inspect')
let renderer,scene,camera,model,manifest,heading=0,position={x:0,z:0},overhead=false
const dispose=root=>root?.traverse(o=>{if(o.isMesh){o.geometry.dispose();for(const m of Array.isArray(o.material)?o.material:[o.material])m.dispose()}})
function draw(){
 if(!renderer||!model)return
 if(overhead){camera.position.set(78,110,78);camera.lookAt(0,0,0)}
 else{camera.position.set(position.x,1.6,position.z);camera.lookAt(position.x+Math.sin(heading)*10,1.6,position.z-Math.cos(heading)*10)}
 camera.aspect=Math.max(1,viewport.clientWidth)/Math.max(1,viewport.clientHeight);camera.updateProjectionMatrix()
 renderer.setSize(viewport.clientWidth,viewport.clientHeight,false);renderer.render(scene,camera)
 inspect.textContent=manifest.cityName+' | '+manifest.geometry.meshCount+' meshes | x='+position.x.toFixed(1)+' z='+position.z.toFixed(1)+' | '+(overhead?'Overhead':'Street level')
}
function setup(){
 if(renderer)return
 renderer=new THREE.WebGLRenderer({antialias:false,powerPreference:'low-power'})
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5))
 scene=new THREE.Scene();scene.background=new THREE.Color(0xb2cce0)
 scene.add(new THREE.HemisphereLight(0xffffff,0x6b7462,2.2))
 const light=new THREE.DirectionalLight(0xffffff,2);light.position.set(60,80,30);scene.add(light)
 camera=new THREE.PerspectiveCamera(65,1,.1,300)
 viewport.appendChild(renderer.domElement)
 renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();setEnabled(false);status.textContent='3D context lost. Reload the page to retry.'})
}
async function load(){
 const id=get('city').value
 if(!cities.has(id))return
 get('load').disabled=true;get('city').disabled=true;setEnabled(false);status.textContent='Loading generated district…'
 let pending
 try{
  setup()
  const base='/generated-assets/global-builder/'+id+'/'
  const response=await fetch(base+'manifest.json')
  if(!response.ok)throw Error('Manifest unavailable')
  const m=await response.json()
  if(m.cityId!==id||m.schema!=='tryamm.global-builder.synthetic-preview.v1'||m.productionCertified!==false||m.publishAuthority!==false||m.realWorldReconstruction!==false||m.geometry?.file!=='preview.glb'||!Array.isArray(m.buildings))throw Error('Invalid preview manifest')
  assertGeometryProofQuality(m.quality)
  const asset=await fetch(base+'preview.glb')
  if(!asset.ok)throw Error('Geometry unavailable')
  const bytes=await asset.arrayBuffer()
  const view=new DataView(bytes)
  if(bytes.byteLength<20||view.getUint32(0,true)!==0x46546c67||view.getUint32(4,true)!==2||view.getUint32(8,true)!==bytes.byteLength||m.geometry.bytes!==bytes.byteLength)throw Error('Invalid GLB')
  const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('')
  if(digest!==m.geometry.sha256)throw Error('Geometry digest mismatch')
  pending=(await new GLTFLoader().parseAsync(bytes,base)).scene
  let count=0;pending.traverse(o=>{if(o.isMesh)count++})
  if(count!==m.geometry.meshCount)throw Error('Mesh count mismatch')
  if(model){scene.remove(model);dispose(model)}
  model=pending;pending=null;scene.add(model);manifest=m
  position={x:0,z:0};heading=0;overhead=false;draw()
  setEnabled(true);status.textContent=m.cityName+' loaded — verified GLB, synthetic preview only.'
 }catch(e){dispose(pending);status.textContent='District could not load: '+(e instanceof Error?e.message:'Unknown error');setEnabled(false)}
 finally{get('load').disabled=false;get('city').disabled=false}
}
function walk(){
 const next={x:position.x+Math.sin(heading)*2,z:position.z-Math.cos(heading)*2}
 if(Math.abs(next.x)>58||Math.abs(next.z)>58||manifest.buildings.some(b=>Math.abs(next.x-b.position[0])<b.size[0]/2+.5&&Math.abs(next.z-b.position[2])<b.size[2]/2+.5)){status.textContent='Movement blocked by district boundary or building.';return}
 position=next;overhead=false;draw()
}
get('load').addEventListener('click',load)
get('walk').addEventListener('click',walk)
get('left').addEventListener('click',()=>{heading-=Math.PI/4;overhead=false;draw()})
get('right').addEventListener('click',()=>{heading+=Math.PI/4;overhead=false;draw()})
get('reset').addEventListener('click',()=>{position={x:0,z:0};heading=0;overhead=false;draw()})
get('overview').addEventListener('click',()=>{overhead=!overhead;draw()})
window.addEventListener('resize',draw)
window.addEventListener('pagehide',()=>{dispose(model);renderer?.dispose()},{once:true})
