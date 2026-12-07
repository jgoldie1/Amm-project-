import {createHash} from 'node:crypto';

const PROFILES=Object.freeze({
 creative:['Reception','Creative studio','Gallery','Project review'],
 beauty:['Reception','Consultation','Esthetics studio','Wellness room','Product shop'],
 wellness:['Reception','Wellness studio','Education room','Product shop'],
 telecom:['Reception','Device showroom','Connectivity lab','Support desk'],
 studio:['Reception','Recording studio','Production booth','Screening room'],
 care:['Reception','Resource navigation','Simulated care room','Staff coordination'],
 retail:['Reception','Showroom','Fitting room','Inventory'],
 food:['Reception','Menu showroom','Simulated kitchen','Dispatch'],
 enterprise:['Reception','Business studio','Meeting room','Training room'],
 mobility:['Reception','Showroom','Accessible practice area','Support desk'],
 fitness:['Reception','Training studio','Equipment room','Recovery lounge'],
 community:['Reception','Community hall','Learning room','Resource desk'],
 logistics:['Reception','Dispatch office','Simulated loading bay','Training room'],
 security:['Reception','Safety education','Staff coordination','Equipment showroom'],
 finance:['Reception','Education room','Consultation room','Resource library'],
 property:['Reception','Property showroom','Virtual residence','Resource desk'],
 farm:['Reception','Farm education','Virtual greenhouse','Produce showroom'],
 unconfirmed:['Reception','Owner review']
});
const REGIONS=new Set(['unassigned','sherman-oaks','hollywood','los-angeles','beverly-hills','studio-city','san-diego','tampa','greenville','detroit']);
const SOUTHERN=['sherman-oaks','hollywood','los-angeles','beverly-hills','studio-city','san-diego'];
const ID=/^[a-z0-9][a-z0-9-]{0,79}$/;
function requireId(v){if(typeof v!=='string'||!ID.test(v))throw new Error('invalid_world_id');return v;}
function digest(v){return createHash('sha256').update(JSON.stringify(v)).digest('hex');}
export function compileBusinessWorld(entry,packageId='digital-twin'){
 if(!entry||typeof entry.name!=='string'||!entry.name.trim()||entry.name.length>180)throw new Error('invalid_business_name');
 const businessId=requireId(entry.id);
 if(!Object.hasOwn(PROFILES,entry.sector))throw new Error('unknown_sector');
 if(!REGIONS.has(entry.region))throw new Error('unknown_region');
 if(!['website','experience','digital-twin','immersive-custom','business-pass'].includes(packageId))throw new Error('unknown_package');
 const enabled=['experience','digital-twin','immersive-custom'].includes(packageId);
 const labels=businessId==='bj-frances'?['Grand lobby','Streaming studio','Recording studio','Video production studio','Creator academy','Character creation lab','Game creation lab','Holographic showroom','Virtual performance stage','Podcast studio','Online store',...["BJ private master bedroom","Bedroom suite 2","Bedroom suite 3","Bedroom suite 4","Bedroom suite 5","Bedroom suite 6","Bedroom suite 7","Bedroom suite 8","Bedroom suite 9","Bedroom suite 10","Bedroom suite 11","Bedroom suite 12","Bedroom suite 13","Bedroom suite 14","Bedroom suite 15","BJ master ensuite bathroom","Suite bathroom 2","Suite bathroom 3","Suite bathroom 4","Suite bathroom 5","Suite bathroom 6","Suite bathroom 7","Suite bathroom 8","Suite bathroom 9","Suite bathroom 10","Suite bathroom 11","Suite bathroom 12","Suite bathroom 13","Suite bathroom 14","Suite bathroom 15","Guest lounge","Formal dining room","Main kitchen","Catering kitchen","Pantry","Private cinema","Gaming lounge","Fitness room","Pool terrace","Outdoor entertainment","Luxury garage","Business administration"]]:PROFILES[entry.sector];
 const rooms=enabled?labels.map((label,i)=>({id:'room-'+(i+1),label,x:i*8,z:0,width:8,depth:8,height:3,accessibleRoutePlanned:true,conceptual:true})): [];
 const portals=rooms.slice(1).map((r,i)=>({from:rooms[i].id,to:r.id,bidirectional:true,width:1.5}));
 const travel=enabled&&SOUTHERN.includes(entry.region)?SOUTHERN.filter(r=>r!==entry.region).map(region=>({region,mode:'planned-virtual-transfer',verified:false})):[];
 const characters=enabled?rooms.map((r,i)=>({id:'npc-'+(i+1),roomId:r.id,role:i===0?'reception':'virtual-guide',synthetic:true,realLikeness:false})):[];
 const model={schema:'tryamm.business-world.v1',businessId,name:entry.name,sector:entry.sector,region:entry.region,packageId,rooms,portals,travel,characters,spawn:rooms.length?{roomId:rooms[0].id,x:0,z:0}:null,
  assetPolicy:{proceduralOnly:true,privateInteriors:false,realLikeness:false,paidGeneration:false},
  integrations:['StreetVerseWorldForger','QuantumAssetForgeOrchestrator','ReusableWorldExecution','UniversalCharacterFactory','HoloGPT','Mycelium','QOCB','OmniCash','CrossVerse','HoloReel'].map(adapter=>({adapter,verified:false})),
  actualServicesEnabled:false,clinicalServicesEnabled:false,checkoutEnabled:false,published:false,certified:false,requiresIndependentRuntimeVerification:true};
 return {...model,digest:digest(model)};
}
/** Native, dependency-free conceptual geometry. Cube mesh shared by every node.
 * Scene units are meters, Y up. Not CAD, collision mesh, or a certified accessible route.
 */
export function buildBusinessWorldGltf(plan){
 if(!plan||plan.schema!=='tryamm.business-world.v1'||!Array.isArray(plan.rooms)||plan.rooms.length>64)throw new Error('invalid_plan');
 const {digest:claimed,...body}=plan;
 if(digest(body)!==claimed)throw new Error('plan_digest_mismatch');
 const positions=[-0.5,-0.5,-0.5,0.5,-0.5,-0.5,0.5,0.5,-0.5,-0.5,0.5,-0.5,-0.5,-0.5,0.5,0.5,-0.5,0.5,0.5,0.5,0.5,-0.5,0.5,0.5];
 const indices=[0,2,1,0,3,2,4,5,6,4,6,7,0,1,5,0,5,4,3,7,6,3,6,2,0,4,7,0,7,3,1,2,6,1,6,5];
 const bytes=Buffer.alloc(positions.length*4+indices.length*2);
 positions.forEach((v,i)=>bytes.writeFloatLE(v,i*4));
 indices.forEach((v,i)=>bytes.writeUInt16LE(v,positions.length*4+i*2));
 const nodes=[];
 function box(name,x,y,z,w,h,d,mesh=0){nodes.push({name,mesh,translation:[x,y,z],scale:[w,h,d]});}
 for(const [i,r] of plan.rooms.entries()){
  if(![r.x,r.z,r.width,r.depth,r.height].every(Number.isFinite)||r.width!==8||r.depth!==8||r.height!==3||r.x!==i*8||r.z!==0)throw new Error('invalid_room_geometry');
  box(r.label+' floor',r.x,-0.1,r.z,8,0.2,8,1);
  box(r.label+' back wall',r.x,1.5,-3.9,8,3,0.2);
  box(r.label+' front wall left',r.x-2.6,1.5,3.9,2.8,3,0.2);
  box(r.label+' front wall right',r.x+2.6,1.5,3.9,2.8,3,0.2);
  if(i===0)box('Exterior left wall',r.x-3.9,1.5,0,0.2,3,8);
  if(i===plan.rooms.length-1)box('Exterior right wall',r.x+3.9,1.5,0,0.2,3,8);
  if(i<plan.rooms.length-1){
   box('Partition back',r.x+4,1.5,-2.375,0.2,3,3.25);
   box('Partition front',r.x+4,1.5,2.375,0.2,3,3.25);
  }
 }
 if(plan.businessId==='bj-frances'&&plan.rooms.length){
 for(const r of plan.rooms){
  box(r.label+' luminous header',r.x,2.8,3.65,3,0.12,0.15,2);
  box(r.label+' holographic display',r.x,1.5,-3.5,2.8,1.5,0.08,2);
  const prop=(name,x,y,z,w,h,d,material=3)=>box(r.label+' / '+name,r.x+x,y,r.z+z,w,h,d,material);
  if(r.label==='BJ private master bedroom'||r.label.startsWith('Bedroom suite ')){
   const master=r.label==='BJ private master bedroom';
   prop('bed base',0,0.25,-1.8,master?2.2:1.6,0.5,2.2);
   prop('mattress',0,0.6,-1.8,master?2.1:1.5,0.2,2.1,4);
   prop('headboard',0,0.85,-3.05,2.4,1.7,0.15);
   prop('left nightstand',-1.7,0.35,-2.3,0.6,0.7,0.6);
   prop('right nightstand',1.7,0.35,-2.3,0.6,0.7,0.6);
   prop('wardrobe',-3,1.1,-1.8,0.8,2.2,1.8);
   if(master){prop('gaming desk',2.7,0.75,2.2,1.7,0.15,0.8);prop('gaming display',2.7,1.35,1.9,1.3,0.7,0.1,2);prop('lounge seat',-2.5,0.45,2.1,1.4,0.9,0.8,4);}
  }
  if(r.label==='BJ master ensuite bathroom'||r.label.startsWith('Suite bathroom ')){
   prop('bath shell',-2.5,0.4,-2.4,1.6,0.8,2.1,4);
   prop('vanity',1.8,0.45,-2.9,2.2,0.9,0.7);
   prop('mirror',1.8,1.65,-3.45,1.8,0.9,0.08,2);
   prop('shower partition',-2.9,1,1.5,0.1,2,1.5,2);
  }
  if(['Main kitchen','Catering kitchen'].includes(r.label)){
   prop('counter',0,0.45,-2.9,5.5,0.9,0.7);
   prop('island',0,0.45,0,2.6,0.9,1.1);
   prop('refrigerator',-3,1,-2.4,0.8,2,0.9,4);
   prop('oven housing',2.6,0.45,-2.9,0.7,0.9,0.7,4);
  }
  if(['Streaming studio','Recording studio','Video production studio','Podcast studio','Creator academy','Character creation lab','Game creation lab','Business administration'].includes(r.label)){
   prop('production desk',-2.6,0.72,-2.6,1.7,0.12,0.8);
   prop('desk pedestal',-2.6,0.32,-2.6,0.5,0.64,0.65);
   prop('production monitor',-2.6,1.15,-2.9,1.05,0.55,0.1,2);
   prop('operator seat',-2.6,0.35,-1.55,0.65,0.7,0.65,4);
   if(['Recording studio','Podcast studio'].includes(r.label)){
    prop('microphone stand',-1.8,0.95,-2.55,0.08,0.45,0.08);
    prop('microphone capsule',-1.8,1.22,-2.55,0.16,0.18,0.16);
   }
  }
  if(r.label==='Online store'){
   for(const x of [-2.5,0,2.5])prop('merchandise display '+x,x,0.65,-2.8,1.45,1.3,0.65);
   prop('service counter',2.65,0.5,2.4,1.5,1,0.7);
  }
  if(r.label==='Formal dining room'){
   prop('dining table',0,0.76,-2.4,3,0.14,1.1);
   for(const x of [-1,0,1])prop('dining seat '+x,x,0.35,-1.4,0.55,0.7,0.55,4);
  }
  if(['Private cinema','Gaming lounge','Guest lounge'].includes(r.label)){
   prop('media screen',0,1.7,-3.3,4,1.8,0.12,2);
   for(const x of [-1.6,0,1.6])prop('seat '+x,x,0.45,1.6,1.2,0.9,0.9,4);
  }

 }
 }
 return {asset:{version:'2.0',generator:'TRYAMM Native Business World Builder'},scene:0,scenes:[{nodes:nodes.map((_,i)=>i)}],nodes,
 meshes:[0,1,2,3,4].map(material=>({primitives:[{attributes:{POSITION:0},indices:1,material}]})),
 materials:[{pbrMetallicRoughness:{baseColorFactor:[0.55,0.45,0.6,1],metallicFactor:0,roughnessFactor:1},doubleSided:true},{pbrMetallicRoughness:{baseColorFactor:[0.75,0.69,0.58,1],metallicFactor:0,roughnessFactor:1},doubleSided:true},{pbrMetallicRoughness:{baseColorFactor:[0.12,0.85,1,0.55],metallicFactor:0,roughnessFactor:0.3},emissiveFactor:[0.12,0.7,1],alphaMode:'BLEND',doubleSided:true},{pbrMetallicRoughness:{baseColorFactor:[0.18,0.13,0.09,1],metallicFactor:0.05,roughnessFactor:0.7}},{pbrMetallicRoughness:{baseColorFactor:[0.91,0.87,0.79,1],metallicFactor:0,roughnessFactor:0.8}}],
 buffers:[{byteLength:bytes.length,uri:'data:application/octet-stream;base64,'+bytes.toString('base64')}],
 bufferViews:[{buffer:0,byteOffset:0,byteLength:positions.length*4,target:34962},{buffer:0,byteOffset:positions.length*4,byteLength:indices.length*2,target:34963}],
 accessors:[{bufferView:0,componentType:5126,count:8,type:'VEC3',min:[-0.5,-0.5,-0.5],max:[0.5,0.5,0.5]},{bufferView:1,componentType:5123,count:36,type:'SCALAR',min:[0],max:[7]}],
 extras:{manifestDigest:claimed,conceptual:true,clinicalServicesEnabled:false,published:false}};
}

/** Export the native glTF as a self-contained binary GLB v2. */
export function buildBusinessWorldGlb(plan){
 const gltf=buildBusinessWorldGltf(plan);
 const binary=Buffer.from(gltf.buffers[0].uri.split(',')[1],'base64');
 delete gltf.buffers[0].uri;
 const raw=Buffer.from(JSON.stringify(gltf),'utf8');
 const json=Buffer.alloc(Math.ceil(raw.length/4)*4,0x20);raw.copy(json);
 const bin=Buffer.alloc(Math.ceil(binary.length/4)*4);binary.copy(bin);
 const out=Buffer.alloc(12+8+json.length+8+bin.length);
 out.writeUInt32LE(0x46546c67,0);out.writeUInt32LE(2,4);out.writeUInt32LE(out.length,8);
 out.writeUInt32LE(json.length,12);out.writeUInt32LE(0x4e4f534a,16);json.copy(out,20);
 const offset=20+json.length;out.writeUInt32LE(bin.length,offset);out.writeUInt32LE(0x004e4942,offset+4);bin.copy(out,offset+8);
 return out;
}
