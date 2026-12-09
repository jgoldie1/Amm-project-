// Offline geometric query adapter using existing Three.js and three-mesh-bvh.
// Virtual geometry only; not physical vehicle sensing or collision certification.
import {BufferGeometry,Float32BufferAttribute,Ray,Vector3,DoubleSide} from 'three'
import {MeshBVH} from 'three-mesh-bvh'
export function createVirtualObstacleIndex(triangles){
 if(!Array.isArray(triangles)||triangles.length<1||triangles.length>20000)throw Error('Invalid obstacle geometry')
 const vertices=[]
 for(const t of triangles){
  if(!Array.isArray(t)||t.length!==3||t.some(v=>!Array.isArray(v)||v.length!==3||v.some(x=>typeof x!=='number'||!Number.isFinite(x)||Math.abs(x)>1500)))throw Error('Invalid virtual triangle')
  const [a,b,c]=t.map(v=>new Vector3(...v))
  if(b.sub(a).cross(c.sub(a)).lengthSq()<1e-10)throw Error('Degenerate virtual triangle')
  for(const p of t)vertices.push(...p)
 }
 const geometry=new BufferGeometry()
 geometry.setAttribute('position',new Float32BufferAttribute(vertices,3))
 let bvh
 try{bvh=new MeshBVH(geometry)}catch(e){geometry.dispose();throw e}
 let disposed=false
 const point=v=>Array.isArray(v)&&v.length===3&&v.every(x=>typeof x==='number'&&Number.isFinite(x)&&Math.abs(x)<=1500)
 return {
  querySegment(from,to){
   if(disposed)throw Error('Virtual obstacle index disposed')
   if(!point(from)||!point(to))throw Error('Invalid virtual segment')
   const origin=new Vector3(...from),direction=new Vector3(...to).sub(origin),length=direction.length()
   if(length<1e-6)throw Error('Degenerate virtual segment')
   const hit=bvh.raycastFirst(new Ray(origin,direction.normalize()),DoubleSide,0,length)
   return {blocked:!!hit,distanceMeters:hit?Math.round(hit.distance*1000)/1000:null,simulationOnly:true,vehicleControl:false,collisionCertified:false}
  },
  dispose(){if(!disposed){disposed=true;geometry.dispose();bvh=null}}
 }
}
