import {faunaBatch} from './StreetVerseFauna'
import * as THREE from 'three'

export type StreetVerseRodentKind='rat'|'mouse'

export function createStreetVerseRodentRuntime(scene:THREE.Scene,player=new THREE.Vector3()){
 const root=new THREE.Group();root.name='streetverse-rodents';scene.add(root)
 const defs=[
  {kind:'rat' as const,x:15,z:51,count:4,size:.18,speed:2.7},
  {kind:'rat' as const,x:-10,z:54,count:3,size:.18,speed:2.5},
  {kind:'mouse' as const,x:9,z:49,count:5,size:.11,speed:3.7},
  {kind:'mouse' as const,x:-14,z:50,count:4,size:.11,speed:3.5},
 ]
 const animals:Array<{kind:StreetVerseRodentKind;x:number;z:number;phase:number;speed:number}>=[]
 const counts={rat:0,mouse:0}
 defs.forEach(d=>{for(let i=0;i<d.count;i++){
  animals.push({kind:d.kind,x:d.x,z:d.z,phase:i*.91+animals.length*.37,speed:d.speed});counts[d.kind]++
 }})
 let scanIndex=0
 const scan=()=>{const kind=(['rat','mouse'] as const)[scanIndex++%2];window.dispatchEvent(new CustomEvent('tryamm:urban-rodent-discovered',{detail:{kind,world:'circle-park'}}));window.dispatchEvent(new CustomEvent('tryamm:streetverse-sanitation-mission-open',{detail:{id:'circle-park-rodent-check',kind,steps:['inspect','secure-food-trash','check-entry-points','maintenance-report']}}))}
 const onScan=()=>scan();window.addEventListener('tryamm:rodent-check-request',onScan)
 const batch=faunaBatch(root)
 const pigeons=[{kind:'pigeon',x:5,z:54,phase:0,speed:1},{kind:'pigeon',x:6,z:55,phase:1,speed:1},{kind:'pigeon',x:-28,z:52,phase:3,speed:1}]
 const tick=(ms:number,focus=player,hour=new Date().getHours())=>{
   batch.begin()
   const distance=(a:{x:number;z:number})=>Math.hypot(a.x-focus.x,a.z-focus.z)
   const nearby=(hour>=19||hour<6?animals:pigeons).filter(a=>distance(a)<24).sort((a,b)=>distance(a)-distance(b)).slice(0,batch.budget(hour))
   for(const animal of nearby){
     const {kind,x,z,phase,speed}=animal
     const t=ms*.001*speed+phase,u=Math.min(1,(t%9)/6),angle=phase+Math.PI*2*u*u*(3-2*u)
     batch.pose(x+.65*Math.sin(angle),0,z+.65*Math.cos(angle),angle+Math.PI/2,kind==='pigeon'?.115:kind==='rat'?.094:.05)
     batch.vertebrate(kind,t,4*u*(1-u))
   }
   batch.end()
 }
 const dispose=()=>{window.removeEventListener('tryamm:rodent-check-request',onScan);root.removeFromParent();root.traverse(o=>{if(o instanceof THREE.Mesh){o.geometry.dispose();(o.material as THREE.Material).dispose()}})}
 return{tick,scan,dispose,counts}
}
