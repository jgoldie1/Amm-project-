import * as THREE from 'three'
import {createAutonomousDistrictPreview} from './StreetVerseAutonomousDistrictPreview'
export function createAutonomousStreetGrid(seed:number,blocks:number){
 const preview=createAutonomousDistrictPreview(seed,blocks)
 const columns=Math.ceil(Math.sqrt(blocks)), rows=Math.ceil(blocks/columns)
 const streets=new THREE.Group()
 streets.name='district-street-grid'
 const road=new THREE.MeshStandardMaterial({color:0x35383d})
 const sidewalk=new THREE.MeshStandardMaterial({color:0xa9a9a9})
 function strip(name:string,x:number,z:number,w:number,d:number,material:THREE.Material,y:number){
  const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,.08,d),material)
  mesh.name=name;mesh.position.set(x,y,z);streets.add(mesh)
 }
 for(let i=0;i<=columns;i++){
  strip('road-north-south-'+i,i*32,rows*16,6,rows*32+6,road,-.04)
  for(const offset of [-4,4])strip('sidewalk-north-south',i*32+offset,rows*16,2,rows*32,sidewalk,.04)
 }
 for(let i=0;i<=rows;i++){
  strip('road-east-west-'+i,columns*16,i*32,columns*32+6,6,road,-.04)
  for(const offset of [-4,4])strip('sidewalk-east-west',columns*16,i*32+offset,columns*32,2,sidewalk,.04)
 }
 preview.root.add(streets)
 return {...preview,streets,dispose(){preview.dispose();road.dispose();sidewalk.dispose()}}
}
