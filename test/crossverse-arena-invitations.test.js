const test=require('node:test'),assert=require('node:assert/strict');
const {createArenaInvitations}=require('../lib/crossverse-arena-invitations');
test('host authorization, recipient binding, replay and no media or payment authorization',()=>{
 const room={hostId:'h',status:'live'},s=createArenaInvitations({getRoom:()=>room});
 assert.throws(()=>s.issue({roomId:'r',hostId:'x',guestId:'g'}));
 const {token}=s.issue({roomId:'r',hostId:'h',guestId:'g'});
 assert.throws(()=>s.redeem({token,userId:'x'}));
 const v=s.redeem({token,userId:'g'});assert.equal(v.roomId,'r');assert.equal(v.mediaAccessGranted,false);assert.equal(v.paymentAuthorized,false);
 assert.throws(()=>s.redeem({token,userId:'g'}));
});
test('expiration, ended room and bounded capacity',()=>{
 let time=0;const room={hostId:'h',status:'live'},s=createArenaInvitations({getRoom:()=>room,now:()=>time,ttlMs:10,capacity:1});
 const args={roomId:'r',hostId:'h',guestId:'g'},a=s.issue(args);
 assert.throws(()=>s.issue(args));time=10;assert.throws(()=>s.redeem({token:a.token,userId:'g'}));
 const b=s.issue(args);room.status='ended';assert.throws(()=>s.redeem({token:b.token,userId:'g'}));
});
