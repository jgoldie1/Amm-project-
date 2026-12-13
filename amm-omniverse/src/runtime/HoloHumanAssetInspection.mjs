// Local structural inventory; never loads textures, executes extensions, uploads or certifies.
export function inspectHumanGlb(buffer){
 if(!(buffer instanceof ArrayBuffer)||buffer.byteLength<24||buffer.byteLength>32*1024*1024)throw Error('Choose a GLB of at most 32 MiB')
 const v=new DataView(buffer)
 if(v.getUint32(0,true)!==0x46546c67||v.getUint32(4,true)!==2||v.getUint32(8,true)!==buffer.byteLength)throw Error('Invalid GLB header')
 let offset=12,doc=null,bin=null
 while(offset<buffer.byteLength){
  if(offset+8>buffer.byteLength)throw Error('Truncated chunk')
  const length=v.getUint32(offset,true),type=v.getUint32(offset+4,true);offset+=8
  if(length%4||offset+length>buffer.byteLength)throw Error('Invalid chunk size')
  if(doc===null){
   if(type!==0x4e4f534a||length>4*1024*1024)throw Error('Invalid JSON chunk')
   doc=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(new Uint8Array(buffer,offset,length)))
   if(!doc||doc.asset?.version!=='2.0')throw Error('Invalid asset version')
  }else if(type===0x004e4942&&bin===null)bin=length
  else throw Error('Unexpected chunk')
  offset+=length
 }
 if(!doc||!Array.isArray(doc.meshes)||!doc.meshes.length)throw Error('Missing character mesh')
 for(const key of ['buffers','images','nodes','skins','animations','accessors','bufferViews']){
  if(doc[key]!==undefined&&!Array.isArray(doc[key]))throw Error('Invalid resource list')
 }
 if((doc.buffers||[]).length!==1||bin===null||!Number.isSafeInteger(doc.buffers[0]?.byteLength)||doc.buffers[0].byteLength<1||doc.buffers[0].byteLength>bin||bin-doc.buffers[0].byteLength>3)throw Error('Missing embedded geometry')
 if([...(doc.buffers||[]),...(doc.images||[])].some(x=>!x||Object.hasOwn(x,'uri')))throw Error('Only self-contained GLB files are accepted')
 const nodes=doc.nodes||[],skins=doc.skins||[],animations=doc.animations||[]
 const skinBindings=nodes.filter(n=>Number.isInteger(n?.skin)&&n.skin>=0&&n.skin<skins.length&&Number.isInteger(n.mesh)&&n.mesh>=0&&n.mesh<doc.meshes.length).length
 const jointCount=new Set(skins.flatMap(s=>Array.isArray(s?.joints)?s.joints.filter(j=>Number.isInteger(j)&&j>=0&&j<nodes.length):[])).size
 const morphTargetCount=doc.meshes.reduce((total,m)=>total+(Array.isArray(m?.primitives)?m.primitives.reduce((n,p)=>n+(Array.isArray(p?.targets)?p.targets.length:0),0):0),0)
 const clipNames=animations.slice(0,30).map((a,i)=>typeof a?.name==='string'?a.name.slice(0,80):'Clip '+(i+1))
 return {meshCount:doc.meshes.length,skinBindings,jointCount,clipCount:animations.length,clipNames,morphTargetCount,bodyRigCandidate:skinBindings>0&&jointCount>0,facialMorphCandidate:morphTargetCount>0,fullValidationPassed:false,lipSyncVerified:false,identityVerified:false,physicalHologramVerified:false,publishAuthority:false}
}
