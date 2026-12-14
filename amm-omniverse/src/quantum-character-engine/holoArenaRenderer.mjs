import * as THREE from 'three'
import {arenaFrame} from './holoArenaLayout.mjs'
// Procedural preview only. The caller owns mounting and disposal.
export function mountHoloArena(container,sport,{reducedMotion=true}={}){
 const layout=arenaFrame(sport,0,reducedMotion)
 const scene=new THREE.Scene()
 scene.background=new THREE.Color(0x101e30)
 const camera=new THREE.PerspectiveCamera(48,1,.1,500)
 camera.position.set(layout.camera.x,layout.camera.y,layout.camera.z)
 camera.lookAt(0,0,0)
 const renderer=new THREE.WebGLRenderer({antialias:true})
 renderer.setPixelRatio(Math.min(globalThis.devicePixelRatio||1,1.5))
 const resources=[]
 const mesh=(geometry,color,x,y,z)=>{
 const material=new THREE.MeshStandardMaterial({color})
 const m=new THREE.Mesh(geometry,material)
 resources.push(geometry,material);m.position.set(x,y,z);scene.add(m);return m
 }
 scene.add(new THREE.HemisphereLight(0xffffff,0x445566,2))
 const light=new THREE.DirectionalLight(0xffffff,2);light.position.set(5,15,8);scene.add(light)
 mesh(new THREE.BoxGeometry(layout.length,.15,layout.width),sport==='basketball'?0xb68142:0x24683f,0,-.08,0)
 const stripe=(x,z,w,d)=>mesh(new THREE.BoxGeometry(w,.025,d),0xf4f4ef,x,.015,z)
 stripe(0,0,.10,layout.width)
 for(const x of [-layout.length/2,layout.length/2])stripe(x,0,.12,layout.width)
 for(const z of [-layout.width/2,layout.width/2])stripe(0,z,layout.length,.12)
 if(sport==='football')for(let i=-4;i<=4;i++)stripe(i*layout.length/10,0,.08,layout.width)
 for(const x of layout.goals){
 if(sport==='basketball'){
 mesh(new THREE.BoxGeometry(.12,1.05,1.8),0xe8edf5,x,3.5,0)
 const hoop=mesh(new THREE.TorusGeometry(.23,.035,8,24),0xf06a25,x-Math.sign(x)*.42,3.05,0);hoop.rotation.x=Math.PI/2
 }else{
 mesh(new THREE.BoxGeometry(.12,.12,5.6),0xf6d352,x,3,0)
 for(const z of [-2.8,2.8])mesh(new THREE.BoxGeometry(.12,4,.12),0xf6d352,x,5,z)
 }
 }
 const actors=layout.players.map(p=>mesh(new THREE.CapsuleGeometry(.28,.95,4,8),p.team?0xff805a:0x32b8ff,p.x,.76,p.z))
 const ball=mesh(new THREE.SphereGeometry(sport==='basketball'?.12:.14,12,8),0xb75a27,layout.ball.x,layout.ball.y,layout.ball.z)
 if(sport==='football')ball.scale.set(1.5,.8,.8)
 let disposed=false
 const draw=()=>{
 if(disposed)return
 const w=Math.max(1,container.clientWidth),h=Math.max(1,container.clientHeight)
 camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false);renderer.render(scene,camera)
 }
 const resize=new ResizeObserver(draw)
 const dispose=()=>{if(disposed)return;disposed=true;resize.disconnect();for(const r of resources)r.dispose();renderer.dispose();renderer.domElement.remove()}
 try{
 renderer.domElement.style.width='100%';renderer.domElement.style.height='100%'
 renderer.domElement.setAttribute('aria-hidden','true')
 container.appendChild(renderer.domElement);resize.observe(container);draw()
 }catch(error){dispose();throw error}
 return {showFrame(phase){if(disposed)return;const frame=arenaFrame(sport,phase,reducedMotion);frame.players.forEach((p,i)=>actors[i].position.set(p.x,.76,p.z));ball.position.set(frame.ball.x,frame.ball.y,frame.ball.z);draw()},dispose}
}
