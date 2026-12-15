// Shared rehearsal/export security primitives. No external actions or automatic uploads.
const roster = new Set(['bj-stubbs','jacobie-stubbs','lateasia-monroe','ARIA','NOVA','JARVIS']);
export function createTurnGate() {
 let generation=0, active=null;
 return Object.freeze({
  begin(id){if(!roster.has(id)||active!==null)return null;active=Object.freeze({id,generation:++generation});return active;},
  accepts(token){return token!==null&&token===active;},
  stop(){active=null;++generation;},
  finish(token){if(token!==null&&token===active){active=null;++generation;return true;}return false;}
 });
}
const encoder=new TextEncoder();
const context=encoder.encode('TRYAMM:HoloStudio:encrypted-plan:v1');
const iterations=600000;
function provider(){if(!globalThis.crypto?.subtle)throw new Error('Secure Web Crypto unavailable');return globalThis.crypto;}
async function key(passphrase,salt){
 if(typeof passphrase!=='string'||passphrase.length<12||passphrase.length>1024)throw new Error('Use a strong passphrase of 12–1024 characters');
 const c=provider(), material=await c.subtle.importKey('raw',encoder.encode(passphrase),'PBKDF2',false,['deriveKey']);
 return c.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations},material,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
}
function bytes(value,min,max){
 if(!Array.isArray(value)||value.length<min||value.length>max||value.some(n=>!Number.isInteger(n)||n<0||n>255))throw new Error('Invalid encrypted envelope');
 return Uint8Array.from(value);
}
export async function encryptPlan(plan,passphrase){
 const c=provider(), plain=encoder.encode(JSON.stringify(plan));
 if(plain.length>262144)throw new Error('Plan too large');
 const salt=c.getRandomValues(new Uint8Array(16)),iv=c.getRandomValues(new Uint8Array(12));
 const encrypted=await c.subtle.encrypt({name:'AES-GCM',iv,additionalData:context,tagLength:128},await key(passphrase,salt),plain);
 return {version:1,salt:[...salt],iv:[...iv],ciphertext:[...new Uint8Array(encrypted)]};
}
export async function decryptPlan(envelope,passphrase){
 if(!envelope||envelope.version!==1)throw new Error('Unsupported encrypted envelope');
 const salt=bytes(envelope.salt,16,16),iv=bytes(envelope.iv,12,12),ciphertext=bytes(envelope.ciphertext,16,262160);
 const plain=await provider().subtle.decrypt({name:'AES-GCM',iv,additionalData:context,tagLength:128},await key(passphrase,salt),ciphertext);
 return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(plain));
}
