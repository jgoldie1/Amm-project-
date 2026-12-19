import * as T from 'three'
export function architecture(model,m){
 const seed=parseInt(m.geometry.sha256.slice(0,6),16)
 const accent=new T.Color().setHSL((seed%360)/360,.43,.45)
 const walls=new T.Color().setHSL(((seed+45)%360)/360,.22,.65)
 const style=['chicago','detroit'].includes(m.cityId)?0:['tampa','san-diego'].includes(m.cityId)?1:(seed%3)
 const parts=[]
 for(const [i,b] of m.buildings.entries()){
  const [x,,z]=b.position,h=b.size[1],side=Math.sign(x)
  const facade=model.getObjectByName(b.id)
  facade.material.color.copy(walls)
  const add=(pos,size,color)=>parts.push({pos,size,color})
  const glass=0x214456
  for(let y=3.4;y<h-.4;y+=2.65){
   for(let col=-2;col<=2;col++)add([x-side*7,y,z+col*2.48],[.08,1.42,style===0?1.18:2.3],glass)
   if(style===1)add([x-side*7.38,y-.8,z],[.85,.16,13.5],0xfaf4dc)
  }
  if(style===0){
   for(let j=-3;j<=3;j++)add([x-side*7, h/2,z+j*2.1],[.26,h,.18],0xa05b43)
   add([x,h,z],[14.4,.42,14.4],0x754432)
  }else if(style===2){
   for(let k=0;k<2;k++)add([x,h+.5+k,z],[11-3*k,1,11-3*k],accent)
  }
  add([x,h+.42,z+(i%2?3:-3)],[4,.9,3],accent)
 }
 const inst=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial(),parts.length)
 parts.forEach(({pos,size,color},i)=>{
  inst.setMatrixAt(i,new T.Matrix4().makeScale(...size).setPosition(...pos))
  inst.setColorAt(i,new T.Color(color))
 })
 inst.name='City facade details';model.add(inst)
}
export function room(type){
 const scene=new T.Scene()
 scene.background=new T.Color(0x20323b)
 const tint=[0x9d4f41,0x2a7775,0xe7ae5f,0x675f96][type]
 function piece(name,x,y,z,w,h,d,color,round=false){
  const mesh=new T.Mesh(round?new T.CylinderGeometry(w,w,d,24):new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color}))
  mesh.name=name;mesh.position.set(x,y,z);scene.add(mesh);return mesh
 }
 piece('Oak floor',0,-.08,0,8,.16,9,0xb48861)
 piece('Rear wall',0,2,-4,8,4,.15,tint)
 for(const s of [-1,1]){
  piece('Wall',s*4,2,0,.16,4,8,0xe6dfce)
  piece('Bench',s*3.35,.46,0,1,.92,3,tint)
  piece('Cushion',s*3.35,.96,0,1,.16,3,0xffedc4)
 }
 piece('Counter',0,.55,-1.35,4,1.1,.88,0x533c34)
 piece('Countertop',0,1.13,-1.35,4.24,.12,1,0xeee8d7)
 piece('Register',1.4,1.4,-1.35,.48,.4,.17,0x233241)
 for(let i=0;i<3;i++){
  piece('Shelf',0,1.1+i*.87,-3.6,6,.1,.6,0x513421)
  for(let j=-2;j<=2;j++){
   const x=j*1.16,y=1.53+i*.87
   if(type===0){piece('Record',x,y,-3.48,.35,.35,.06,0x121622,true).rotation.x=Math.PI/2;piece('Label',x,y,-3.44,.115,.1,.03,0xffbc54,true).rotation.x=Math.PI/2}
   if(type===1){const wheel=new T.Mesh(new T.TorusGeometry(.32,.044,8,28),new T.MeshStandardMaterial({color:0x19232b}));wheel.position.set(x,y,-3.48);scene.add(wheel)}
   if(type===2){const loaf=piece('Loaf',x,y-.24,-3.5,.3,.2,.25,0xaf622f,true);loaf.scale.x=1.5}
   if(type===3)piece('Poster',x,y,-3.47,.7,.72,.06,[0xf2c75c,0x2da3ac,0xfc7753][(i+j+3)%3])
  }
 }
 scene.add(new T.HemisphereLight(0xfff7dd,0xb5c8e5,2))
 const light=new T.PointLight(0xffe9bd,30,12);light.position.set(0,3.5,.4);scene.add(light)
 return scene
}
