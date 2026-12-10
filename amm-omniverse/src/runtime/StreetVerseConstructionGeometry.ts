import * as THREE from 'three'
type Box={x:number;z:number;width:number;depth:number;height?:number}
export function buildConstructionGeometry(input:unknown):THREE.Group{
 const d=input as {source?:string;runtimeVerified?:boolean;publishApproved?:boolean;roads?:Box[];buildings?:Box[]}
 if(!d||d.source!=='TRYAMM_SYNTHETIC'||d.runtimeVerified!==false||d.publishApproved!==false||!Array.isArray(d.roads)||!Array.isArray(d.buildings)||d.roads.length>18||d.buildings.length>64||!d.roads.length||!d.buildings.length)throw new Error('Invalid construction preview')
 const valid=(b:Box,h:number)=>b&&[b.x,b.z,b.width,b.depth,h].every(Number.isFinite)&&Math.abs(b.x)<=400&&Math.abs(b.z)<=400&&b.width>0&&b.width<=400&&b.depth>0&&b.depth<=400&&h>0&&h<=100
 if(!d.roads.every(b=>valid(b,0.1))||!d.buildings.every(b=>valid(b,b?.height??NaN)&&b.width>=.45&&b.depth>=.45&&b.height!>=1.65&&b.width<=90&&b.depth<=90))throw new Error('Invalid geometry dimensions')
 const group=new THREE.Group()
 group.name='streetverse-construction-preview'
 group.userData={source:'TRYAMM_SYNTHETIC',productionCertified:false,publishAuthority:false}
 const roadMaterial=new THREE.MeshStandardMaterial({color:0x444950}),buildingMaterial=new THREE.MeshStandardMaterial({color:0x9ba9b8})
 for(const [boxes,road] of [[d.roads,true],[d.buildings,false]] as const){for(const b of boxes){const h=road?0.1:b.height!;const mesh=new THREE.Mesh(new THREE.BoxGeometry(b.width,h,b.depth),road?roadMaterial:buildingMaterial);mesh.position.set(b.x,h/2,b.z);mesh.userData={constructionBuilding:!road};group.add(mesh)}}
 return group
}
