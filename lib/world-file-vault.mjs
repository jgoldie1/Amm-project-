import {mkdirSync,readFileSync,writeFileSync,renameSync,unlinkSync,openSync,closeSync,fsyncSync} from 'node:fs';
import {join} from 'node:path';
import {randomBytes} from 'node:crypto';
import {sealCheckpoint,openCheckpoint} from './world-checkpoint-crypto.mjs';
export function createFileVault(directory,key){
 if(!Buffer.isBuffer(key)||key.length!==32)throw new Error('Invalid key');const secret=Buffer.from(key);mkdirSync(directory,{recursive:true,mode:0o700});
 const path=id=>{if(typeof id!=='string'||!/^[A-Za-z0-9_-]{1,80}$/.test(id))throw new Error('Invalid id');return join(directory,id+'.json');};
 function load(id){let raw;try{raw=readFileSync(path(id),'utf8');}catch(e){if(e.code==='ENOENT')return null;throw e;}const p=openCheckpoint(secret,id,JSON.parse(raw));if(p.id!==id||!Number.isSafeInteger(p.revision)||p.revision<0)throw new Error('Invalid checkpoint');return p;}
 function save(id,p,expected){const dest=path(id),prior=load(id);if(!p||p.id!==id||!Number.isSafeInteger(expected)||expected< -1||!Number.isSafeInteger(p.revision)||(prior?.revision??-1)!==expected||p.revision!==expected+1)throw new Error('Revision conflict');const tmp=dest+'.'+randomBytes(12).toString('hex')+'.tmp';let fd;try{fd=openSync(tmp,'wx',0o600);writeFileSync(fd,JSON.stringify(sealCheckpoint(secret,id,p)));fsyncSync(fd);closeSync(fd);fd=undefined;renameSync(tmp,dest);const directoryFd=openSync(directory,'r');try{fsyncSync(directoryFd);}finally{closeSync(directoryFd);}}catch(error){if(fd!==undefined){try{closeSync(fd);}catch{/* preserve original failure */}}try{unlinkSync(tmp);}catch{/* preserve original failure */}throw error;}return p.revision;}
 return Object.freeze({load,save});
}
