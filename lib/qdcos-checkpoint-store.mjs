import {createCipheriv,createDecipheriv,randomBytes} from 'node:crypto';
import {open,readFile,rename,unlink,mkdir,lstat} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {newJobJournal,applyJobEvent,exportJobCheckpoint,restoreJobCheckpoint} from './qdcos-job-journal.mjs';

const MAX=1024*1024;
function seal(journal,key,scope){
 const iv=randomBytes(12),cipher=createCipheriv('aes-256-gcm',key,iv);
 cipher.setAAD(Buffer.from('tryamm.qdcos.checkpoint.v1:'+scope));
 const data=Buffer.concat([cipher.update(JSON.stringify(exportJobCheckpoint(journal)),'utf8'),cipher.final()]);
 return Buffer.from(JSON.stringify({version:1,iv:iv.toString('hex'),tag:cipher.getAuthTag().toString('hex'),data:data.toString('base64')}));
}
function unseal(bytes,key,scope){
 if(bytes.length>MAX)throw Error('Checkpoint size limit');
 const e=JSON.parse(bytes.toString('utf8'));
 if(e.version!==1||!/^([a-f0-9]{24})$/.test(e.iv)||!/^([a-f0-9]{32})$/.test(e.tag)||typeof e.data!=='string')throw Error('Invalid checkpoint envelope');
 const decipher=createDecipheriv('aes-256-gcm',key,Buffer.from(e.iv,'hex'));
 decipher.setAAD(Buffer.from('tryamm.qdcos.checkpoint.v1:'+scope));
 decipher.setAuthTag(Buffer.from(e.tag,'hex'));
 const plain=Buffer.concat([decipher.update(Buffer.from(e.data,'base64')),decipher.final()]);
 return restoreJobCheckpoint(JSON.parse(plain.toString('utf8')));
}
async function saveAtomic(dir,file,bytes){
 if(bytes.length>MAX)throw Error('Checkpoint size limit');
 const temp=join(dir,'.checkpoint-'+randomBytes(16).toString('hex'));
 let handle;
 try{
  handle=await open(temp,'wx',0o600);
  await handle.writeFile(bytes);await handle.sync();await handle.close();handle=null;
  await rename(temp,file);
  const parent=await open(dir,'r');
  try{await parent.sync();}finally{await parent.close();}
 }finally{if(handle)await handle.close().catch(()=>{});await unlink(temp).catch(()=>{});}
}
// Local Linux pilot. Exclusive lock fails closed after an unclean exit; an operator must verify no writer remains before removing a stale lock. Not tenant authorization or rollback protection.
export async function openCheckpointStore({directory,key,scope}={}){
 if(typeof directory!=='string'||!directory||!Buffer.isBuffer(key)||key.length!==32||typeof scope!=='string'||!/^[-a-zA-Z0-9_]{1,100}$/.test(scope))throw Error('Invalid checkpoint store configuration');
 const secret=Buffer.from(key),dir=resolve(directory),file=join(dir,scope+'.checkpoint');
 await mkdir(dir,{recursive:true,mode:0o700});
 const dirInfo=await lstat(dir);
 if(!dirInfo.isDirectory()||dirInfo.isSymbolicLink()||(dirInfo.mode&0o077)!==0)throw Error('Private checkpoint directory required');
 const lockPath=join(dir,scope+'.lock');
 let lock;
 try{lock=await open(lockPath,'wx',0o600);}catch(e){secret.fill(0);throw e;}
 const releaseLock=async()=>{await lock.close();await unlink(lockPath);};
 let journal;
 try{
  const info=await lstat(file);
  if(!info.isFile()||info.isSymbolicLink()||(info.mode&0o077)!==0||info.size>MAX)throw Error('Invalid checkpoint file');
  journal=unseal(await readFile(file),secret,scope);
 }catch(e){
  if(e.code!=='ENOENT'){secret.fill(0);await releaseLock();throw e;}
  journal=newJobJournal();
 }
 // Commit recovered state before accepting new events.
 try{await saveAtomic(dir,file,seal(journal,secret,scope));}catch(e){secret.fill(0);await releaseLock();throw e;}
 let chain=Promise.resolve(),closed=false,poisoned=false,closing;
 return {
  snapshot(){if(closed||poisoned)throw Error('Store unavailable');return structuredClone(journal);},
  apply(event,expectedRevision){
   if(closed||poisoned)return Promise.reject(Error('Store unavailable'));
   const eventCopy=structuredClone(event);
   const task=chain.then(async()=>{
    if(poisoned)throw Error('Store unavailable');
    const next=applyJobEvent(journal,eventCopy,expectedRevision);
    if(next.revision===journal.revision)return structuredClone(journal);
    try{await saveAtomic(dir,file,seal(next,secret,scope));}catch(e){poisoned=true;throw e;}
    journal=next;return structuredClone(journal);
   });
   chain=task.then(()=>{},()=>{});
   return task;
  },
  close(){if(!closing){closed=true;closing=chain.then(async()=>{secret.fill(0);await releaseLock();});}return closing;}
 };
}
