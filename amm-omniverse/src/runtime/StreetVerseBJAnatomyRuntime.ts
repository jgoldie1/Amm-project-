import * as THREE from 'three'
import type {AnatomyProfile} from './StreetVerseThreeCastHealthRuntime'

/** Fictional, non-medical organ visualization shared by three playable casts. Hidden during normal gameplay. */
export type BJOrganName=string
export interface BJAnatomyHandle {
  root:THREE.Group
  setVisible:(visible:boolean)=>void
  setCondition:(condition:'healthy'|'injured')=>void
  setExploded:(enabled:boolean)=>void
  setXRay:(enabled:boolean)=>void
  tick:(elapsedSeconds:number)=>void
  dispose:()=>void
}
const ORGAN_LAYOUT:{name:BJOrganName;position:[number,number,number];size:[number,number,number];color:number}[]=[
  {name:'brain',position:[0,1.68,0],size:[.105,.085,.10],color:0xb5a2bb},
  {name:'heart',position:[-.055,1.33,.065],size:[.095,.12,.07],color:0x9c354c},
  {name:'left-lung',position:[-.17,1.37,.02],size:[.115,.20,.075],color:0xc47c83},
  {name:'right-lung',position:[.17,1.37,.02],size:[.115,.20,.075],color:0xc47c83},
  {name:'liver',position:[.12,1.10,.045],size:[.22,.085,.11],color:0x85464b},
  {name:'stomach',position:[-.12,1.075,.07],size:[.105,.115,.08],color:0xc88a91},
  {name:'left-kidney',position:[-.14,.99,-.055],size:[.065,.09,.05],color:0x9d5964},
  {name:'right-kidney',position:[.14,.99,-.055],size:[.065,.09,.05],color:0x9d5964},
]
// Non-clinical organ diagrams. Positions are stylized for interactive education,
 // not anatomically validated measurements. Each species group has its own set.
const OTHER_ORGANS:Record<string,string[]>={
 mammal:['heart','left-lung','right-lung','stomach','liver','left-kidney','right-kidney'],
 bird:['heart','left-lung','right-lung','air-sacs','crop','gizzard','liver'],
 fish:['heart','left-gill','right-gill','stomach','liver','swim-bladder'],
 insect:['brain','dorsal-vessel','tracheae','gut','malpighian-tubules'],
 reptile:['heart','left-lung','right-lung','stomach','liver','kidneys'],
 amphibian:['heart','lungs','skin-respiration','stomach','kidneys'],
}
function organLayoutForProfile(profile:AnatomyProfile){
 if(profile==='adult-human'||profile==='teen-human'||profile==='child-human')return ORGAN_LAYOUT
 const names=OTHER_ORGANS[profile]||[]
 return names.map((name,i)=>({
  name,
  position:[(i%3-1)*.15,1.25-Math.floor(i/3)*.17,.02] as [number,number,number],
  size:[.085,.115,.075] as [number,number,number],
  color:name.includes('gill')?0xbf687f:name.includes('heart')?0x9c354c:0x95647b,
 }))
}

/** Stylized procedural shapes; not a clinical atlas or calibrated body scan. */
function organGeometry(name:string):THREE.BufferGeometry{
  const geometry=new THREE.SphereGeometry(1,24,18)
  const p=geometry.getAttribute('position')
  for(let i=0;i<p.count;i++){
    let x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    if(name==='heart'){x*=.78+.22*y;y-=.18*(1-y*y);z*=.85+.15*y}
    else if(name.includes('lung')){x*=.80+.20*(1-y);z*=.86+.14*y}
    else if(name.includes('kidney')){x+=.25*(1-y*y);z*=.75}
    else if(name==='liver'){y*=.75+.25*x;z*=.8+.2*x}
    else if(name==='stomach'){x+=.32*y;z*=.85}
    else if(name==='brain'){const fold=1+.035*Math.cos(x*19)*Math.cos(y*17)*Math.cos(z*15);x*=fold;y*=fold;z*=fold}
    p.setXYZ(i,x,y,z)
  }
  geometry.computeVertexNormals()
  geometry.computeBoundingSphere()
  return geometry
}
function anatomyBone(hero:THREE.Object3D,name:string):THREE.Bone|undefined{
  const aliases=name==='brain'?['head','head01']:['chest','upperchest','spine03','spine3','spine02','spine2','spine01','spine1','spine','pelvis','hips']
  const bones:THREE.Bone[]=[]
  hero.traverse(o=>{if(o instanceof THREE.Bone)bones.push(o)})
  for(const alias of aliases){
    const bone=bones.find(b=>b.name.toLowerCase().replace(/[^a-z0-9]/g,'').replace(/^mixamorig/,'')===alias)
    if(bone)return bone
  }
  return undefined
}

export function installStreetVerseBJAnatomy(hero:THREE.Object3D,characterId:string='bj-stubbs',profile:AnatomyProfile='adult-human'):BJAnatomyHandle{
  const overlayName=characterId+'-anatomy-overlay'
  const existing=hero.getObjectByName(overlayName)
  if(existing){existing.traverse(object=>{if(object instanceof THREE.Mesh){object.geometry.dispose();if(Array.isArray(object.material))object.material.forEach(material=>material.dispose());else object.material.dispose()}});existing.parent?.remove(existing)}
  const root=new THREE.Group()
  root.name=overlayName
  root.visible=false
  root.userData={fictional:true,medicalAccuracy:false,renderMode:'hidden-by-default',characterId,source:'gameplay-organs-not-photo-inferred',profile}
  const materials:THREE.MeshStandardMaterial[]=[]
  const organs:{mesh:THREE.Mesh;origin:THREE.Vector3;direction:THREE.Vector3}[]=[]
  const bindings:{anchor:THREE.Group;bone:THREE.Bone;offset:THREE.Matrix4}[]=[]
  const inverse=new THREE.Matrix4(), pose=new THREE.Matrix4()
  const human=profile==='adult-human'||profile==='teen-human'||profile==='child-human'
  hero.add(root)
  hero.updateWorldMatrix(true,true)
  let exploded=false,xray=false,injured=false
  for(const organ of organLayoutForProfile(profile)){
    const material=new THREE.MeshStandardMaterial({color:organ.color,roughness:.75,transparent:true,opacity:.86,depthWrite:false})
    const mesh=new THREE.Mesh(organGeometry(organ.name),material)
    mesh.name=characterId+'-organ-'+organ.name
    mesh.position.set(...organ.position)
    mesh.scale.set(...organ.size)
    mesh.userData={organ:organ.name,fictional:true}
    materials.push(material)
    organs.push({mesh,origin:mesh.position.clone(),direction:new THREE.Vector3(Math.sign(mesh.position.x||1)*.3,(mesh.position.y-1.18)*.45,.20)})
    const bone=human?anatomyBone(hero,organ.name):undefined
    if(bone){
      const anchor=new THREE.Group()
      anchor.matrixAutoUpdate=false
      root.add(anchor)
      anchor.add(mesh)
      bindings.push({anchor,bone,offset:bone.matrixWorld.clone().invert().multiply(root.matrixWorld)})
      mesh.userData.boundBone=bone.name
    }else root.add(mesh)
  }
  root.userData.boundOrganCount=bindings.length
  root.userData.rigStatus=bindings.length===organs.length&&organs.length>0?'bone-bound':bindings.length>0?'partial':'root-fallback'
  return {
    root,
    setVisible:visible=>{root.visible=visible},
    setCondition:condition=>{injured=condition==='injured';root.userData.condition=condition;materials.forEach(m=>{m.opacity=injured?.7:.86;m.emissive.setHex(injured?0x330008:0x000000)})},
    setExploded:enabled=>{exploded=enabled;root.userData.exploded=enabled;root.visible=enabled||xray},
    setXRay:enabled=>{xray=enabled;root.userData.xray=enabled;root.visible=enabled||exploded;materials.forEach(m=>{m.depthTest=!enabled})},
    tick:elapsedSeconds=>{if(!root.visible)return;hero.updateWorldMatrix(true,true);inverse.copy(root.matrixWorld).invert();for(const b of bindings){pose.copy(inverse).multiply(b.bone.matrixWorld).multiply(b.offset);b.anchor.matrix.copy(pose);b.anchor.matrixWorldNeedsUpdate=true}for(const organ of organs){const target=organ.origin.clone().addScaledVector(organ.direction,exploded?1:0);organ.mesh.position.lerp(target,.16);if(organ.mesh.name===characterId+'-organ-heart')organ.mesh.scale.set(.095*(1+.035*Math.sin(elapsedSeconds*5)),.12*(1+.035*Math.sin(elapsedSeconds*5)),.07*(1+.035*Math.sin(elapsedSeconds*5)))}},
    dispose:()=>{root.parent?.remove(root);root.traverse(o=>{if(o instanceof THREE.Mesh)o.geometry.dispose()});materials.forEach(m=>m.dispose())},
  }
}
