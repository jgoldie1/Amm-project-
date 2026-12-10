import * as THREE from 'three'

/** Build conservative local-space collision boxes from loaded synthetic preview meshes.
 * Geometry remains preview-grade: these proxies are movement blockers, not certified
 * physics, navigation meshes, real-world geometry, or publish authority.
 */
export function buildGeneratedDistrictCollisionBoxes(root:THREE.Group):THREE.Box3[]{
 root.updateMatrixWorld(true)
 const boxes:THREE.Box3[]=[]
 root.traverse(object=>{
  const mesh=object as THREE.Mesh
  if(!mesh.isMesh||!mesh.geometry)return
  const name=mesh.name.toLowerCase()
  if(/ground|floor|road|sidewalk|terrain|plane|water|roof-shadow|label/.test(name))return
  if(!mesh.geometry.boundingBox)mesh.geometry.computeBoundingBox()
  const local=mesh.geometry.boundingBox
  if(!local)return
  const bounds=new THREE.Box3().setFromObject(mesh)
  if(bounds.isEmpty())return
  const size=bounds.getSize(new THREE.Vector3())
  // Reject thin decorative parts and tiny props. Keep full building/solid wall meshes.
  const tolerance=mesh.userData.constructionBuilding===true?1e-5:0
  if(size.y<1.65-tolerance||size.x<.45-tolerance||size.z<.45-tolerance)return
  if(size.x>90+tolerance||size.y>100+tolerance||size.z>90+tolerance)return
  boxes.push(bounds.expandByScalar(.12))
 })
 return boxes
}

/** Camera capsule approximation for the current first-person walking preview. */
export function generatedDistrictBlocksMovement(
 position:THREE.Vector3,
 colliders:readonly THREE.Box3[],
 radius=.62,
 height=4.6,
):boolean{
 const body=new THREE.Box3().setFromCenterAndSize(
  new THREE.Vector3(position.x,position.y+height/2,position.z),
  new THREE.Vector3(radius*2,height,radius*2),
 )
 return colliders.some(collider=>body.intersectsBox(collider))
}
