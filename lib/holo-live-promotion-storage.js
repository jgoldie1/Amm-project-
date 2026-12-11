'use strict';
const fs=require('node:fs');
const path=require('node:path');
const {randomUUID}=require('node:crypto');
function openPromotionStorage(file){
 if(typeof file!=='string'||!path.isAbsolute(file))throw Error('Absolute private persistent file required');
 const dir=path.dirname(file);
 if(!fs.statSync(dir).isDirectory())throw Error('Storage directory unavailable');
 const read=()=>{
  if(!fs.existsSync(file))return {campaigns:[],events:[]};
  const s=JSON.parse(fs.readFileSync(file,'utf8'));
  if(s.version!==1||!Array.isArray(s.campaigns)||!Array.isArray(s.events)||s.campaigns.length>250||s.events.length>10000)throw Error('Invalid campaign snapshot');
  for(const pair of [...s.campaigns,...s.events])if(!Array.isArray(pair)||pair.length!==2||typeof pair[0]!=='string'||!pair[1]||typeof pair[1]!=='object')throw Error('Invalid campaign record');
  return s;
 };
 const write=(campaigns,events)=>{
  const tmp=file+'.'+randomUUID()+'.tmp';
  let fd;
  try{
   fd=fs.openSync(tmp,'wx',0o600);
   fs.writeFileSync(fd,JSON.stringify({version:1,campaigns:[...campaigns],events:[...events]}));
   fs.fsyncSync(fd);fs.closeSync(fd);fd=undefined;fs.renameSync(tmp,file);
  }finally{if(fd!==undefined)fs.closeSync(fd);if(fs.existsSync(tmp))fs.unlinkSync(tmp);}
 };
 const initial=read();
 // Verify the explicitly provisioned directory is writable before enabling traffic.
 write(initial.campaigns,initial.events);
 return {initial,write};
}
module.exports={openPromotionStorage};
