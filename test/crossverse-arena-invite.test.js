'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createArenaInviteStore}=require('../lib/crossverse-arena-invite');
const room={id:'arena1',hostId:'host',status:'live'};
test('only room host can invite a distinct account; redemption is bound and single-use',()=>{
 const s=createArenaInviteStore();
 assert.throws(()=>s.issue({room,hostId:'other',guestId:'guest'}));
 assert.throws(()=>s.issue({room,hostId:'host',guestId:'host'}));
 const {token}=s.issue({room,hostId:'host',guestId:'guest'});
 assert.throws(()=>s.redeem({token,guestId:'other',room}));
 const result=s.redeem({token,guestId:'guest',room});
 assert.equal(result.grantsMediaToken,false);assert.equal(result.grantsPayout,false);
 assert.throws(()=>s.redeem({token,guestId:'guest',room}));
});
test('expiry, capacity, closed room and revocation',()=>{
 let time=0;const s=createArenaInviteStore({now:()=>time,maxInvites:1,ttlMs:1000});
 const issue=()=>s.issue({room,hostId:'host',guestId:'guest'});
 let {token}=issue();assert.throws(issue);
 assert.throws(()=>s.redeem({token,guestId:'guest',room:{...room,status:'ended'}}));
 time=1000;assert.throws(()=>s.redeem({token,guestId:'guest',room}));
 ({token}=issue());s.revokeRoom(room.id);
 assert.throws(()=>s.redeem({token,guestId:'guest',room}));
});
