'use strict';
const {randomBytes,createHash}=require('node:crypto');
function createArenaInvitations({getRoom,now=Date.now,capacity=1000,ttlMs=600000}){
 const pending=new Map(),hash=t=>createHash('sha256').update(t).digest('hex');
 const sweep=()=>{for(const [k,v] of pending)if(v.expiresAt<=now())pending.delete(k)};
 return {
  issue({roomId,hostId,guestId}){
   sweep();const room=getRoom(roomId);
   if(!room||room.status!=='live'||room.hostId!==hostId||!hostId||typeof guestId!=='string'||!guestId||guestId===hostId)throw Error('Not authorized');
   if(pending.size>=capacity)throw Error('Invitation capacity reached');
   const token=randomBytes(32).toString('base64url'),expiresAt=now()+ttlMs;
   pending.set(hash(token),{roomId,hostId,guestId,expiresAt});
   return {token,expiresAt};
  },
  redeem({token,userId}){
   sweep();if(typeof token!=='string'||!/^[A-Za-z0-9_-]{43}$/.test(token))throw Error('Invalid invitation');
   const key=hash(token),invite=pending.get(key);
   if(!invite||!userId||invite.guestId!==userId)throw Error('Invalid invitation');
   const room=getRoom(invite.roomId);
   if(!room||room.status!=='live'||room.hostId!==invite.hostId){pending.delete(key);throw Error('Room unavailable')}
   pending.delete(key);
   return {roomId:invite.roomId,guestId:userId,invitationAccepted:true,mediaAccessGranted:false,paymentAuthorized:false};
  }
 };
}
module.exports={createArenaInvitations};
