// Original TRYAMM compiler. Rectangular footprint prototype; no external data fetching.
export function compileGeoGlb({origin,buildings}){
 const valid=p=>p&&Number.isFinite(p.lat)&&Math.abs(p.lat)<85&&Number.isFinite(p.lng)&&Math.abs(p.lng)<=180;
 if(!valid(origin)||!Array.isArray(buildings)||!buildings.length||buildings.length>10000)throw Error('Invalid origin or building count');
 const positions=[],indices=[];
 const project=p=>{if(!valid(p))throw Error('Invalid coordinate');return [(p.lng-origin.lng)*111319.49*Math.cos(origin.lat*Math.PI/180),-(p.lat-origin.lat)*111319.49]};
 for(const b of buildings){
 const [x,z]=project(b);const {width,depth,height}=b;
 if(![width,depth,height].every(v=>Number.isFinite(v)&&v>0&&v<=1000)||Math.hypot(x,z)>20000)throw Error('Invalid building dimensions or distance');
 const n=positions.length/3;
 for(const y of [0,height])for(const [dx,dz] of [[-1,-1],[1,-1],[1,1],[-1,1]])positions.push(x+dx*width/2,y,z+dz*depth/2);
 for(const i of [0,1,2,0,2,3,4,6,5,4,7,6,0,4,5,0,5,1,1,5,6,1,6,2,2,6,7,2,7,3,3,7,4,3,4,0])indices.push(n+i);
 }
 const p=new Float32Array(positions),ix=new Uint32Array(indices),bin=new Uint8Array(p.byteLength+ix.byteLength);bin.set(new Uint8Array(p.buffer));bin.set(new Uint8Array(ix.buffer),p.byteLength);
 const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];for(let i=0;i<p.length;i++){min[i%3]=Math.min(min[i%3],p[i]);max[i%3]=Math.max(max[i%3],p[i]);}
 const doc={asset:{version:'2.0',generator:'TRYAMM Quantum Geo GLB'},scene:0,scenes:[{nodes:[0]}],nodes:[{mesh:0,extras:{origin,approximateProjection:true}}],meshes:[{primitives:[{attributes:{POSITION:0},indices:1,material:0}]}],materials:[{doubleSided:true,pbrMetallicRoughness:{baseColorFactor:[0.65,0.7,0.75,1],metallicFactor:0,roughnessFactor:1}}],buffers:[{byteLength:bin.length}],bufferViews:[{buffer:0,byteOffset:0,byteLength:p.byteLength,target:34962},{buffer:0,byteOffset:p.byteLength,byteLength:ix.byteLength,target:34963}],accessors:[{bufferView:0,componentType:5126,count:p.length/3,type:'VEC3',min,max},{bufferView:1,componentType:5125,count:ix.length,type:'SCALAR'}]};
 const raw=new TextEncoder().encode(JSON.stringify(doc)),len=(raw.length+3)&~3,out=new Uint8Array(28+len+bin.length),v=new DataView(out.buffer);
 v.setUint32(0,0x46546c67,true);v.setUint32(4,2,true);v.setUint32(8,out.length,true);v.setUint32(12,len,true);v.setUint32(16,0x4e4f534a,true);out.fill(32,20,20+len);out.set(raw,20);v.setUint32(20+len,bin.length,true);v.setUint32(24+len,0x004e4942,true);out.set(bin,28+len);return out;
}
