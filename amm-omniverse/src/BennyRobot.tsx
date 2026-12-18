import {useEffect,useRef} from 'react'
import * as T from 'three'

export default function BennyRobot({speaking}:{speaking:boolean}){
 const canvas=useRef<HTMLCanvasElement>(null)
 const talking=useRef(speaking)
 useEffect(()=>{talking.current=speaking},[speaking])
 useEffect(()=>{
  const el=canvas.current
  if(!el)return
  let renderer:T.WebGLRenderer
  try{renderer=new T.WebGLRenderer({canvas:el,alpha:true,antialias:true})}
  catch{el.hidden=true;return}
  renderer.setSize(400,320,false)
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(39,1.25,.1,20)
  camera.position.z=5
  const body=new T.Group()
  scene.add(body,new T.HemisphereLight(0xd5faff,0x456098,2))
  const light=new T.DirectionalLight(0xffffff,3)
  light.position.set(3,5,4);scene.add(light)
  const sphere=new T.SphereGeometry(1,32,24)
  const metal=new T.MeshStandardMaterial({color:0xc1d6ec,metalness:.42,roughness:.3})
  const glass=new T.MeshStandardMaterial({color:0x041628})
  const cyan=new T.MeshBasicMaterial({color:0x51faff})
  const gold=new T.MeshBasicMaterial({color:0xffc250})
  function part(m:T.Material,x:number,y:number,z:number,w:number,h:number,d:number){
   const obj=new T.Mesh(sphere,m)
   obj.position.set(x,y,z);obj.scale.set(w,h,d);body.add(obj);return obj
  }
  part(metal,0,-.81,0,.79,.75,.5)
  part(glass,0,-.83,.42,.36,.31,.13)
  part(gold,0,-.83,.55,.13,.13,.04)
  part(metal,0,.56,0,1.1,.88,.78)
  part(glass,0,.54,.45,.96,.69,.46)
  const eyes=[-1,1].map(side=>{
   part(gold,side*1.07,.5,0,.14,.31,.31)
   part(metal,side*.88,-.83,0,.21,.49,.25)
   return part(cyan,side*.36,.62,.87,.092,.15,.05)
  })
  const mouth=part(cyan,0,.24,.875,.2,.026,.035)
  const haloMaterial=new T.MeshBasicMaterial({color:0x38efff,transparent:true,opacity:.52})
  const ring=new T.TorusGeometry(1.45,.016,8,96)
  const halo=new T.Mesh(ring,haloMaterial)
  halo.position.z=-.65
  scene.add(halo)
  const grid=new T.MeshBasicMaterial({wireframe:true,color:0x14cfea,transparent:true,opacity:.10})
  part(grid,0,.56,0,1.116,.896,.796)
  part(grid,0,-.81,0,.81,.77,.52)
  const motion=matchMedia('(prefers-reduced-motion: reduce)')
  let frame=0
  function draw(t:number){
   const animate=!motion.matches
   haloMaterial.opacity=animate ? .5+.2*Math.cos(t/550):.52
   body.rotation.y=animate ? .12*Math.sin(t/1200):0
   for(const eye of eyes)eye.scale.y=animate&&t%4300<125 ? .018:.15
   mouth.scale.y=animate&&talking.current ? .065+.04*Math.sin(t/49):.026
   renderer.render(scene,camera)
   if(animate)frame=requestAnimationFrame(draw)
  }
  function reset(){cancelAnimationFrame(frame);draw(500)}
  reset();motion.addEventListener('change',reset)
  return()=>{motion.removeEventListener('change',reset);cancelAnimationFrame(frame)
   for(const resource of [sphere,metal,glass,cyan,gold,grid,ring,haloMaterial,renderer])resource.dispose()}
 },[])
 return <canvas ref={canvas} aria-label="Benny holographic robot" role="img" style={{width:'100%',maxWidth:210,height:'auto'}}/>
}

