const enc=new TextEncoder();
async function digest(text){const b=await crypto.subtle.digest('SHA-256',enc.encode(text));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');}
export async function createSessionCheckpoint({sessionId,revision,payload,createdAt=new Date().toISOString()}){
 if(typeof sessionId!=='string'||!sessionId.trim()||sessionId.length>128||!Number.isSafeInteger(revision)||revision<0||!payload||typeof payload!=='object'||ArrayBuffer.isView(payload))throw new Error('Invalid checkpoint');
 const body={version:1,sessionId,revision,createdAt,payload:structuredClone(payload)};
 const serialized=JSON.stringify(body);if(serialized.length>2_000_000)throw new Error('Checkpoint too large');
 return Object.freeze({...body,sha256:await digest(serialized)});
}
export async function verifySessionCheckpoint(checkpoint){
 if(!checkpoint||checkpoint.version!==1||typeof checkpoint.sha256!=='string')return false;
 const {sha256,...body}=checkpoint;
 try{return sha256===await digest(JSON.stringify(body));}catch{return false;}
}
