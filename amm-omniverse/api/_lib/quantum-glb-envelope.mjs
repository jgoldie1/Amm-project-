// Structural GLB envelope inspection, not full Khronos validation or visual certification.
export function inspectGlbEnvelope(bytes){
 if(!Buffer.isBuffer(bytes)||bytes.length<24||bytes.length>100*1024*1024)throw Error('Invalid GLB size');
 if(bytes.readUInt32LE(0)!==0x46546c67||bytes.readUInt32LE(4)!==2||bytes.readUInt32LE(8)!==bytes.length)throw Error('Invalid GLB header');
 let offset=12,json=null,binBytes=0,hasBin=false;
 while(offset<bytes.length){
  if(offset+8>bytes.length)throw Error('Truncated GLB chunk');
  const length=bytes.readUInt32LE(offset),type=bytes.readUInt32LE(offset+4);offset+=8;
  if(length%4||offset+length>bytes.length)throw Error('Invalid GLB chunk bounds');
  if(json===null){if(type!==0x4e4f534a||length>16*1024*1024)throw Error('Invalid GLB JSON chunk');json=JSON.parse(bytes.toString('utf8',offset,offset+length));if(!json||json.asset?.version!=='2.0')throw Error('Invalid glTF asset version')}
  else if(type===0x004e4942&&!hasBin){hasBin=true;binBytes=length}
  else throw Error('Unsupported or duplicate GLB chunk');
  offset+=length;
 }
 if(!json||!Array.isArray(json.meshes)||!json.meshes.length)throw Error('GLB has no meshes');
 for(const group of ['buffers','images']){if(json[group]!==undefined&&!Array.isArray(json[group]))throw Error('Invalid glTF resource list');for(const item of json[group]||[]){if(!item||Object.hasOwn(item,'uri'))throw Error('External or inline URI resources require separate review')}}
 const buffers=json.buffers||[];
 if(buffers.length!==1||!hasBin||!Number.isSafeInteger(buffers[0].byteLength)||buffers[0].byteLength<1||buffers[0].byteLength>binBytes||binBytes-buffers[0].byteLength>3)throw Error('Invalid embedded binary buffer');
 for(const view of json.bufferViews||[]){const start=view.byteOffset??0;if(view.buffer!==0||!Number.isSafeInteger(start)||start<0||!Number.isSafeInteger(view.byteLength)||view.byteLength<1||start+view.byteLength>buffers[0].byteLength)throw Error('Invalid buffer view')}
 return {bytes:bytes.length,meshCount:json.meshes.length,skinCount:Array.isArray(json.skins)?json.skins.length:0,animationCount:Array.isArray(json.animations)?json.animations.length:0,envelopeChecked:true,fullValidationPassed:false,releaseCertified:false};
}
