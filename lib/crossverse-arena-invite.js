'use strict';
const {randomBytes,createHash}=require('node:crypto');
const digest=token=>createHash('sha256').update(token).digest('hex');
function createArenaInviteStore({now=Date.now,maxInvites=1000,ttlMs=600000}={}){
 if(!Number.isSafeInteger(maxInvites)||maxInvites<1||maxInvites>10000||!Number.isSafeInteger(ttlMs)||ttlMs<1000||ttlMs>3600000)throw Error('Invalid invitation limits');
 const invites=new Map();
 function prune(){for(const [key,value] of invites)if(value.expiresAt<=now())invites.delete(key);}
 function issue({room,hostId,guestId}={}){
  prune();
  if(!room||room.status!=='live'||typeof room.id!=='string'||!room.id||typeof hostId!=='string'||!hostId||room.hostId!==hostId||typeof guestId!=='string'||!guestId||guestId===hostId)throw Error('Live room host and distinct invited account required');
  if(invites.size>=maxInvites)throw Error('Invite capacity reached');
  const token=randomBytes(32).toString('base64url'),expiresAt=now()+ttlMs;
  invites.set(digest(token),{roomId:room.id,hostId,guestId,expiresAt});
  return {token,expiresAt};
 }
 function redeem({token,guestId,room}={}){
  prune();
  if(typeof token!=='string'||!/^[A-Za-z0-9_-]{43}$/.test(token))throw Error('Invalid invitation');
  const key=digest(token),value=invites.get(key);
  if(!value||value.guestId!==guestId||!room||room.id!==value.roomId||room.hostId!==value.hostId||room.status!=='live')throw Error('Invitation unavailable');
  invites.delete(key);
  return {roomId:value.roomId,guestId,role:'invited-participant',requiresRoomAuthorization:true,grantsMediaToken:false,grantsPayout:false};
 }
 function revokeRoom(roomId){for(const [key,value] of invites)if(value.roomId===roomId)invites.delete(key);}
 return {issue,redeem,revokeRoom};
}
module.exports={createArenaInviteStore};
