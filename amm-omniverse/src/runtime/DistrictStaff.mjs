import * as THREE from 'three'
export function populate(model,stops){
 const group=new THREE.Group()
 const block=new THREE.BoxGeometry(),ball=new THREE.SphereGeometry(.21,10,8)
 const materials=[0x26a69a,0xe76541,0xf2bb45,0x8d79df,0x263754,0x935438,0x583421].map(color=>new THREE.MeshStandardMaterial({color}))
 for(const t of stops){
  const sign=Math.sign(t.x),agent=new THREE.Group()
  agent.position.set(t.x,.05,t.z)
  agent.name=t.person+' • '+t.shop
  function piece(geometry,c,x,y,z,w=1,h=1,d=1){
   const mesh=new THREE.Mesh(geometry,materials[c])
   mesh.position.set(x,y,z);mesh.scale.set(w,h,d);agent.add(mesh)
  }
  piece(block,4,sign*.96,1.22,0,.12,2.44,1.65)
  piece(block,t.type,sign*.43,2.55,0,1.3,.22,3.5)
  piece(ball,5+t.type%2,0,1.58,0)
  piece(block,t.type,0,1.04,0,.36,.7,.47)
  for(const side of [-1,1]){
   piece(block,4,0,.35,side*.13,.19,.7,.19)
   piece(block,5+t.type%2,0,1,side*.32,.15,.58,.14)
  }
  group.add(agent)
 }
 model.add(group)
 return group
}
