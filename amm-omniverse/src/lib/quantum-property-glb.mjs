// glTF 2.0 binary export: assembled coordinates, not exploded viewer transforms.
export function exportPropertyGLB(project){
 if(project?.source!=='TRYAMM_SYNTHETIC'||!Array.isArray(project.parts)||!project.parts.length||project.parts.length>2000)throw new Error('Invalid synthetic property');
 const ids=new Set();
 for(const p of project.parts){
 if(typeof p.id!=='string'||!p.id||p.id.length>128||ids.has(p.id)||typeof p.label!=='string'||p.label.length>128||!['transit','street','building'].includes(p.level)||![p.x,p.y,p.z,p.w,p.h,p.d].every(v=>Number.isFinite(v)&&Math.abs(v)<=1000)||Math.min(p.w,p.h,p.d)<=0||!Number.isInteger(p.color)||p.color<0||p.color>0xffffff)throw new Error('Invalid geometry');
 ids.add(p.id);
 }
 const positions=[],normals=[],indices=[];
 const faces=[
 [[1,0,0],[[.5,-.5,-.5],[.5,.5,-.5],[.5,.5,.5],[.5,-.5,.5]]],
 [[-1,0,0],[[-.5,-.5,.5],[-.5,.5,.5],[-.5,.5,-.5],[-.5,-.5,-.5]]],
 [[0,1,0],[[-.5,.5,-.5],[-.5,.5,.5],[.5,.5,.5],[.5,.5,-.5]]],
 [[0,-1,0],[[-.5,-.5,.5],[-.5,-.5,-.5],[.5,-.5,-.5],[.5,-.5,.5]]],
 [[0,0,1],[[-.5,-.5,.5],[.5,-.5,.5],[.5,.5,.5],[-.5,.5,.5]]],
 [[0,0,-1],[[.5,-.5,-.5],[-.5,-.5,-.5],[-.5,.5,-.5],[.5,.5,-.5]]]];
 for(const [normal,verts] of faces){const i=positions.length/3;for(const v of verts){positions.push(...v);normals.push(...normal);}indices.push(i,i+1,i+2,i,i+2,i+3);}
 const bin=new ArrayBuffer(positions.length*4+normals.length*4+indices.length*2),v=new DataView(bin);
 positions.forEach((x,i)=>v.setFloat32(i*4,x,true));normals.forEach((x,i)=>v.setFloat32(positions.length*4+i*4,x,true));indices.forEach((x,i)=>v.setUint16((positions.length+normals.length)*4+i*2,x,true));
 const g={asset:{version:'2.0',generator:'TRYAMM HoloProperty'},scene:0,scenes:[{nodes:[]}],nodes:[],meshes:[],materials:[],buffers:[{byteLength:bin.byteLength}],bufferViews:[{buffer:0,byteOffset:0,byteLength:positions.length*4,target:34962},{buffer:0,byteOffset:positions.length*4,byteLength:normals.length*4,target:34962},{buffer:0,byteOffset:(positions.length+normals.length)*4,byteLength:indices.length*2,target:34963}],accessors:[{bufferView:0,componentType:5126,count:24,type:'VEC3',min:[-.5,-.5,-.5],max:[.5,.5,.5]},{bufferView:1,componentType:5126,count:24,type:'VEC3'},{bufferView:2,componentType:5123,count:36,type:'SCALAR',min:[0],max:[23]}],extras:{source:'TRYAMM_SYNTHETIC',runtimeVerified:false,publishApproved:false,commercialDeliveryAuthorized:false}};
 const materials=new Map(),linear=x=>{x/=255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4;};
 for(const p of project.parts){
 const key=p.color+':'+(p.kind==='light');
 if(!materials.has(key)){
 const rgb=[linear(p.color>>16&255),linear(p.color>>8&255),linear(p.color&255)],i=g.materials.length;
 g.materials.push({pbrMetallicRoughness:{baseColorFactor:[...rgb,1],metallicFactor:0,roughnessFactor:.78},...(p.kind==='light'?{emissiveFactor:rgb}:{})});
 g.meshes.push({primitives:[{attributes:{POSITION:0,NORMAL:1},indices:2,material:i}]});materials.set(key,i);
 }
 g.scenes[0].nodes.push(g.nodes.length);g.nodes.push({name:p.id,mesh:materials.get(key),translation:[p.x,p.y,p.z],scale:[p.w,p.h,p.d],extras:{label:p.label,level:p.level,kind:p.kind}});
 }
 const json=new TextEncoder().encode(JSON.stringify(g)),jlen=Math.ceil(json.length/4)*4,total=12+8+jlen+8+bin.byteLength;
 const out=new ArrayBuffer(total),d=new DataView(out),b=new Uint8Array(out);
 d.setUint32(0,0x46546c67,true);d.setUint32(4,2,true);d.setUint32(8,total,true);d.setUint32(12,jlen,true);d.setUint32(16,0x4e4f534a,true);b.fill(32,20,20+jlen);b.set(json,20);d.setUint32(20+jlen,bin.byteLength,true);d.setUint32(24+jlen,0x004e4942,true);b.set(new Uint8Array(bin),28+jlen);
 return out;
}
