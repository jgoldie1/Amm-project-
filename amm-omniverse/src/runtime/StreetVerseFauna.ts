import * as T from 'three'
import {ecologyBudget} from '../data/StreetVerseCompanionEcologyEngine'

// One draw per population. Coordinates are in metres, local forward is +Z.
export function faunaBatch(root:T.Group){
 // Cache horizontal walk surfaces once. Exclude tree canopies, tall props and water.
 const pads:T.Box3[]=[]
 root.parent?.traverse(obj=>{
   if(!(obj instanceof T.Mesh)||obj instanceof T.InstancedMesh||!obj.visible||obj.geometry.type!=='BoxGeometry')return
   if(/water|pool|vehicle/i.test(obj.name))return
   obj.updateWorldMatrix(true,false)
   if(!obj.geometry.boundingBox)obj.geometry.computeBoundingBox()
   const box=obj.geometry.boundingBox!.clone().applyMatrix4(obj.matrixWorld)
   if(box.max.y>0&&box.max.y<.45&&box.max.x-box.min.x>1&&box.max.z-box.min.z>1)pads.push(box)
 })
 const parts=new T.InstancedMesh(new T.SphereGeometry(1,10,7),new T.MeshStandardMaterial({roughness:.74}),512)
 parts.name='StreetVerse articulated wildlife'
 parts.count=0;parts.frustumCulled=false;root.add(parts)
 const frame=new T.Object3D(),bone=new T.Object3D(),tint=new T.Color()
 function part(c:number,x:number,y:number,z:number,w:number,h:number,d:number,roll=0,pitch=0){
   bone.position.set(x,y,z);bone.rotation.set(pitch,0,roll);bone.scale.set(w,h,d);bone.updateMatrix()
   parts.setMatrixAt(parts.count,bone.matrix.premultiply(frame.matrix))
   parts.setColorAt(parts.count++,tint.setHex(c))
 }
 function pose(x:number,y:number,z:number,angle:number,scale:number){
   let ground=0
   for(const {min,max} of pads)if(x>=min.x&&x<=max.x&&z>=min.z&&z<=max.z)ground=Math.max(ground,max.y)
   frame.position.set(x,ground+y,z);frame.rotation.y=angle;frame.scale.setScalar(scale);frame.updateMatrix()
 }
 function insect(k:string,color:number,air:number,t:number){
   const dark=0x231e20,wide=k==='butterfly',long=k==='dragonfly',round=k==='ladybug'
   part(color,0,0,-.26,round?.63:long?.13:.38,.32,long?1.25:.67)
   part(dark,0,0,.36,.31,.28,.33);part(dark,0,.04,.76,.24,.24,.24)
   if(k==='bee')for(const z of [-.55,-.21,.1])part(dark,0,0,z,.394,.33,.075)
   for(const side of [-1,1]){
     part(0x151923,.19*side,.12,.88,.10,.11,.11)
     part(dark,.21*side,.34,1,.024,.34,.024,-side*.36,.45)
     for(let j=-1;j<=1;j++){
       const shift=air?0:.13*Math.sin(t*19+j*Math.PI)*side
       part(dark,.45*side,-.15,j*.38+shift,.38,.045,.045,-side*.49)
       part(dark,.77*side,-.39,j*.38+shift,.05,.18,.045,side*.36)
       if(round)part(dark,.26*side,.291,j*.28-.25,.084,.04,.08)
     }
     if(air>0||wide){
       const a=air?.66+.58*Math.sin(t*(wide?18:56)):1.34
       for(const j of [-1,1]){
         const l=wide?(j===1?1.36:1):long?1.38:.79
         const x=side*l*Math.cos(a),y=l*Math.sin(a)
         part(wide?dark:0xa5dce7,x,y+.09,j*.42,l,.042,wide?.66:long?.17:.31,side*a)
         if(wide)part(0xed882e,x,y+.14,j*.42,l*.83,.052,.5,side*a)
       }
     }
   }
 }
 function vertebrate(kind:string,t:number,motion:number){
   const bird=kind==='pigeon',fur=bird?0x738096:kind==='rat'?0x645247:0x94857e
   const bob=Math.sin(t*14)*motion
   part(fur,0,.86,0,.59,.57,1.16)
   const y=bird?1.78+.1*bob:.85+.05*bob
   part(bird?0x33575a:fur,0,y,.87,.44,.44,.52)
   part(bird?0xd4b490:0xb7988b,0,y-.09,1.37,.16,.11,.27)
   for(const s of [-1,1]){
     part(0x141318,s*.32,y+.09,1.17,.093,.093,.094)
     if(bird){
       part(0x404957,s*.45,1,-.22,.21,.43,1.03)
       part(0xb55741,s*.21,.32,.1,.05,.29,.05,0,bob*s*.45)
     }else part(0xb27e71,s*.34,1.23,.71,.18,.24,.075)
     for(const j of bird?[1]:[-1,1]){
       const step=j*s*bob
       part(0xba8267,s*.27,.07+Math.max(0,step)*.14,(bird?.16:j*.62)+step*.21,.11,.07,.24)
       if(!bird)part(fur,s*.36,.4,j*.6+step*.12,.16,.31,.2,0,-step*.4)
     }
   }
   if(bird)part(0x343f4a,0,.96,-1.2,.37,.11,.79)
   else for(let j=0;j<9;j++)part(0xb08070,.27*Math.sin(j*.38+t*2)*j/9,.11+.43*Math.exp(-j*.55),-.87-j*.18,.085-j*.006,.074-j*.005,.17)
 }
 return {parts,pose,insect,vertebrate,begin(){parts.count=0},end(){
   parts.instanceMatrix.needsUpdate=true;if(parts.instanceColor)parts.instanceColor.needsUpdate=true
 },budget(hour:number){return ecologyBudget({zone:'park',distanceToPlayer:0,mobile:true,missionRelevant:false,companionPresent:false,hour}).ambientAnimals}}
}
