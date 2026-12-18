import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
const entries=window.districts,select=document.querySelector('select'),label=document.querySelector('output')
const r=new T.WebGLRenderer({antialias:true}),scene=new T.Scene(),cam=new T.PerspectiveCamera(44,1,.2,500)
document.body.prepend(r.domElement);scene.background=new T.Color(0xadd7ed)
const light=new T.DirectionalLight(0xffecd6,2.3);light.position.set(40,60,25);scene.add(light,new T.HemisphereLight(0xffffff,0xcbd3df,1.7))
const orbit=new OrbitControls(cam,r.domElement);orbit.maxPolarAngle=1.53;orbit.minDistance=9;orbit.maxDistance=215;orbit.target.set(0,4,0)
function draw(){r.render(scene,cam)}
function resize(){cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();r.setSize(innerWidth,innerHeight);draw()}
onresize=resize;resize();orbit.addEventListener('change',draw)
for(const a of entries)select.add(new Option(a.number+'  ·  '+a.name,a.id))
let current,version=0
async function show(){
 const v=++version,a=entries[select.selectedIndex];label.value='Loading…'
 const query=a.name==='Near West Side'?'1111 S Ashland Ave':a.name+' community area'
 document.querySelector('a').href='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(query+', Chicago, IL')
 try{
 const data=a.data?Uint8Array.from(atob(a.data),x=>x.charCodeAt(0)).buffer:await (await fetch(a.id+'.glb')).arrayBuffer()
 const model=(await new GLTFLoader().parseAsync(data,'')).scene
 if(v!==version){model.traverse(m=>{if(m.isMesh){m.geometry.dispose();m.material.dispose()}});return}
 if(current){scene.remove(current);current.traverse(m=>{if(m.isMesh){m.geometry.dispose();m.material.dispose()}})}
 current=model;scene.add(model);cam.position.set(24,65,111);orbit.target.set(0,4,0);orbit.update();draw();label.value=a.name+' • Synthetic preview'+(a.anchors.length?' • Planned: '+a.anchors.slice(0,3).join(', '):'')
 }catch{if(v===version)label.value='Could not load '+a.name}
}
select.value='chicago-near-west-side';select.onchange=show;show()
