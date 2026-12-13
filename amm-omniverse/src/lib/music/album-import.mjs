export const TRACK_LIMIT=64;
export function planAlbumImport(files){
 if(!Array.isArray(files)||files.length===0||files.length>256)throw new Error('Select 1–256 audio files');
 return Object.freeze(files.map((file,index)=>{
 if(typeof file?.name!=='string'||!file.name.trim()||!/\.(wav|mp3|flac|m4a|ogg|aiff)$/i.test(file.name)||!Number.isSafeInteger(file.size)||file.size<=0||file.size>512*1024*1024)throw new Error('Unsupported or oversized audio file');
 return Object.freeze({id:'source-'+(index+1),name:file.name,size:file.size,originalPreserved:true,decodeVerified:false});
 }));
}
export function assignStudioTracks(sourceIds){
 if(!Array.isArray(sourceIds)||sourceIds.length>TRACK_LIMIT||sourceIds.some(x=>typeof x!=='string'||!x.trim())||new Set(sourceIds).size!==sourceIds.length)throw new Error('Invalid track assignment');
 return Object.freeze(Array.from({length:TRACK_LIMIT},(_,i)=>Object.freeze({track:i+1,sourceId:sourceIds[i]??null,gain:1,pan:0,mute:false,solo:false})));
}
