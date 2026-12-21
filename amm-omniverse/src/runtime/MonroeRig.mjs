import * as T from 'three'
// Calibrated only for the hash-pinned LaTeasia textured recovery GLB.
export function monroeRig(original){
 let mesh
 original.traverse(o=>{if(o.isSkinnedMesh)mesh=o})
 if(mesh?.geometry.attributes.position.count!==20686)throw Error('Unexpected body mesh')
 const g=mesh.geometry
 g.rotateZ(.30);g.rotateY(-Math.PI/2)
 const scene=new T.SkinnedMesh(g,mesh.material),bones=[],links=[],tracks=[]
 function joint(name,parent,x,y,z=0){
  const bone=new T.Bone(),p=new T.Vector3(x,y,z)
  bone.name=name;bone.position.copy(p)
  if(parent){
   bone.position.sub(parent.p)
   links.push({line:new T.Line3(parent.p,p),id:parent.id})
  }
  ;(parent?.bone||scene).add(bone)
  return {bone,p,id:bones.push(bone)-1}
 }
 const hips=joint('Hips',null,0,.87,0)
 const chest=joint('Chest',joint('Spine',hips,0,1.03),0,1.22)
 joint('Crown',joint('Head',joint('Neck',chest,0,1.39),0,1.48),0,1.69)
 for(const s of [-1,1]){
  const side=s>0?'Left':'Right'
  let parent=chest
  for(const [name,x,y,z] of [['Clavicle',.06,1.32,0],['Arm',.179,1.335,0],['Forearm',.285,1.1,.025],['Hand',.35,.91,.06],['PalmEnd',.386,.815,.06],['Thigh',.101,.865,0],['Shin',.128,.49,.012],['Foot',.15,.11,-.044],['Toe',.154,.045,.095]]){
   parent=joint(side+name,name==='Thigh'?hips:parent,s*x,y,z)
  }
  for(const [part,amp,offset] of [['Thigh',-.28,0],['Shin',.25,.27],['Foot',-.10,-.08],['Arm',.23,0],['Forearm',-.08,-.12]]){
   const times=[],values=[]
   for(let i=0;i<=32;i++){
    times.push(i/32)
    const angle=offset+amp*s*Math.sin(i*Math.PI/16+(part==='Shin'?-1.2:0))
    values.push(Math.sin(angle/2),0,0,Math.cos(angle/2))
   }
   tracks.push(new T.QuaternionKeyframeTrack(side+part+'.quaternion',times,values))
  }
 }
 const ids=[],weights=[],v=new T.Vector3(),q=new T.Vector3()
 for(let i=0;i<g.attributes.position.count;i++){
  v.fromBufferAttribute(g.attributes.position,i)
  const near=links.map(({line,id})=>({id,d:v.distanceToSquared(line.closestPointToPoint(v,true,q))})).sort((a,b)=>a.d-b.d).slice(0,4)
  const w=near.map(r=>Math.exp((near[0].d-r.d)/.003))
  const sum=w.reduce((a,b)=>a+b)
  near.forEach((r,j)=>{ids.push(r.id);weights.push(w[j]/sum)})
 }
 g.setAttribute('skinIndex',new T.Uint16BufferAttribute(ids,4))
 g.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4))
 g.computeBoundingSphere();scene.updateMatrixWorld(true);scene.bind(new T.Skeleton(bones));mesh.skeleton.dispose()
 return {scene,animations:[new T.AnimationClip('MonroeWalk',1,tracks)]}
}
