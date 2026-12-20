import {readFile,writeFile} from 'node:fs/promises'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {createHash} from 'node:crypto'
import {validateBytes} from 'gltf-validator'
import {NodeIO} from '@gltf-transform/core'
import {MeshBVH} from 'three-mesh-bvh'
import {BufferGeometry,BufferAttribute,DoubleSide,Ray,Vector3,Matrix4} from 'three'
import {routes} from './route-replay.mjs'

export async function audit(bytes,d){
 const report=await validateBytes(bytes,{maxIssues:50})
 if(report.issues.numErrors)throw Error('Invalid GLB in '+d.id)
 if(createHash('sha256').update(bytes).digest('hex')!==d.sha256)throw Error('File changed '+d.id)
 const doc=await new NodeIO().readBinary(bytes)
 const triangles=[],buildings=new Set()
 const scene=doc.getRoot().getDefaultScene()??doc.getRoot().listScenes()[0]
 scene.traverse(node=>{
  const name=node.getName()
  if(!node.getMesh()||['ground','road-0','road-1'].includes(name))return
  if(name.startsWith('block-'))buildings.add(name)
  const transform=new Matrix4().fromArray(node.getWorldMatrix())
  for(const prim of node.getMesh().listPrimitives()){
   if(prim.getMode()!==4)throw Error('Expected triangles')
   const pos=prim.getAttribute('POSITION'),indices=prim.getIndices()
   for(let i=0;i<(indices??pos).getCount();i++){
    const point=pos.getElement(indices?indices.getScalar(i):i,[])
    triangles.push(...new Vector3(...point).applyMatrix4(transform).toArray())
   }
  }
 })
 if(buildings.size!==16||!triangles.length)throw Error('Missing buildings')
 const geometry=new BufferGeometry()
 geometry.setAttribute('position',new BufferAttribute(new Float32Array(triangles),3))
 const tree=new MeshBVH(geometry)
 let rays=0
 for(const [index,leg] of d.legs.entries()){
  for(let i=1;i<leg.points.length;i++){
   const [x,z]=leg.points[i-1],[u,v]=leg.points[i]
   const delta=new Vector3(u-x,0,v-z),length=delta.length()
   if(!Number.isFinite(length)||!length)throw Error('Invalid segment')
   delta.normalize()
   for(const height of [.45,1.6])for(const offset of [-.4,0,.4]){
    const ray=new Ray(new Vector3(x-offset*delta.z,height,z+offset*delta.x),delta)
    if(tree.raycastFirst(ray,DoubleSide,0,length))throw Error(d.id+' blocked at stop '+(index+1)+' segment '+i)
    rays++
   }
  }
 }
 geometry.dispose()
 return {id:d.id,sha256:d.sha256,buildings:buildings.size,rays,warnings:report.issues.numWarnings}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 const base='public/generated-assets/global-builder'
 const districts=routes(JSON.parse(await readFile(join(base,'verified.json'),'utf8')))
 const results=[]
 for(const d of districts)results.push(await audit(await readFile(join(base,d.id,'preview.glb')),d))
 const report={productionCertified:false,scope:'Static preview building rays only',results}
 await writeFile(process.argv[2]||'route-audit.json',JSON.stringify(report,null,2))
 console.log(results.length,'districts',results.reduce((a,r)=>a+r.rays,0),'clear rays',results.reduce((a,r)=>a+r.warnings,0),'warnings')
}
