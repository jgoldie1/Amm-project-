import {createHash} from 'node:crypto';
import {requireUser} from '../_lib/security.js';
const devices=new Set(['holovisor-xr','holo5dx','holotv','holocube','holobox','holofon','tube-speaker','beat-pro','beat-buds','fon-drive']);
const handedness=new Set(['left','right','either']);
export function canonicalPassport(body){
 if(!body||typeof body!=='object'||Array.isArray(body))throw new Error('Invalid passport');
 if(!Array.isArray(body.devices)||body.devices.length>10||body.devices.some(d=>typeof d!=='string'||!devices.has(d)))throw new Error('Invalid device preferences');
 if(!handedness.has(body.handedness)||typeof body.reducedMotion!=='boolean')throw new Error('Invalid accessibility preferences');
 return {version:1,devices:[...new Set(body.devices)].sort(),handedness:body.handedness,reducedMotion:body.reducedMotion};
}
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='POST')return res.status(405).json({error:'Method not allowed'});
 const user=await requireUser(req,res);if(!user)return;
 try{
  if(typeof req.body==='string'&&req.body.length>4096)return res.status(413).json({error:'Request too large'});
  const body=typeof req.body==='string'?JSON.parse(req.body):req.body;
  const passport=canonicalPassport(body);
  const digest=createHash('sha256').update('TRYAMM:passport-draft:v1\\0').update(JSON.stringify(passport)).digest('hex');
  return res.status(200).json({passport,digest,algorithm:'SHA-256',status:'authenticated-draft-digest',persisted:false,anchored:false,ownershipVerified:false,paymentAuthorized:false});
 }catch{return res.status(400).json({error:'Invalid passport preferences'});}
}
