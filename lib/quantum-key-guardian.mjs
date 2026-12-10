import {sealCheckpoint,openCheckpoint} from './world-checkpoint-crypto.mjs';
const valid=id=>typeof id==='string'&&/^[A-Za-z0-9_-]{1,80}$/.test(id);
export function createKeyGuardian(keys,active){
 if(!(keys instanceof Map)||!valid(active)||!keys.has(active))throw new Error('Invalid key registry');
 const registry=new Map();
 for(const [id,key] of keys){if(!valid(id)||!Buffer.isBuffer(key)||key.length!==32)throw new Error('Invalid key');registry.set(id,Buffer.from(key));}
 function seal(id,payload){return {keyId:active,envelope:sealCheckpoint(registry.get(active),id,{keyId:active,payload})};}
 function open(id,record){if(!record||!valid(record.keyId)||!registry.has(record.keyId))throw new Error('Unknown key');const decoded=openCheckpoint(registry.get(record.keyId),id,record.envelope);if(decoded.keyId!==record.keyId)throw new Error('Key identity mismatch');return decoded.payload;}
 return Object.freeze({seal,open,rewrap(id,record){return seal(id,open(id,record));}});
}
