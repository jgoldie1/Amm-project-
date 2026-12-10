import {sealCheckpoint,openCheckpoint} from './world-checkpoint-crypto.mjs';
const validId=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,80}$/.test(x);
export function createCheckpointVault(keys,activeKeyId){
 if(!(keys instanceof Map)||!validId(activeKeyId)||!keys.has(activeKeyId))throw new Error('Invalid key registry');
 const registry=new Map([...keys].map(([id,key])=>{if(!validId(id)||!Buffer.isBuffer(key)||key.length!==32)throw new Error('Invalid key');return [id,Buffer.from(key)];}));
 const records=new Map();
 return Object.freeze({
 save(id,checkpoint,expectedRevision){if(!validId(id)||!checkpoint||checkpoint.id!==id||!Number.isSafeInteger(checkpoint.revision)||checkpoint.revision<0)throw new Error('Invalid checkpoint');const prior=records.get(id);if((prior?.revision??-1)!==expectedRevision||checkpoint.revision!==expectedRevision+1)throw new Error('Revision conflict');const envelope=sealCheckpoint(registry.get(activeKeyId),id,{keyId:activeKeyId,checkpoint});records.set(id,{revision:checkpoint.revision,keyId:activeKeyId,envelope});return checkpoint.revision;},
 load(id){const r=records.get(id);if(!r)return null;const p=openCheckpoint(registry.get(r.keyId),id,r.envelope);if(p.keyId!==r.keyId||p.checkpoint.id!==id||p.checkpoint.revision!==r.revision)throw new Error('Integrity failure');return p.checkpoint;}
 });
}
