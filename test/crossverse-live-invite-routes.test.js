'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {registerCrossVerseLiveInvites}=require('../lib/crossverse-live-invite-routes');
function setup(enabled=true){
 const routes=new Map(),room={id:'r',hostId:'h',status:'live',ticketPriceCents:0},users=[{id:'h',isCreator:true},{id:'g',isCreator:true},{id:'x',isCreator:true}];
 registerCrossVerseLiveInvites({app:{post:(p,...f)=>routes.set(p,f)},auth:(q,s,n)=>q.user?n():s.status(401).json({}),getStore:()=>({rooms:[room],users}),enabled});
 const call=(suffix,user,body)=>{let status=200,data;const q={user:users.find(u=>u.id===user),body},s={status(n){status=n;return this},json(d){data=d;return this}};const f=routes.get('/api/crossverse/arena/invites'+suffix);let i=0;const next=()=>f[i++](q,s,next);next();return {status,data};};return {call,room};
}
test('disabled and unauthenticated requests rejected',()=>{assert.equal(setup(false).call('','h',{}).status,503);assert.equal(setup().call('',null,{}).status,401);});
test('host-only invitation and bound redemption without media access',()=>{const {call,room}=setup();const body={roomId:'r',guestId:'g'};assert.equal(call('','x',body).status,403);const created=call('','h',body);assert.equal(created.status,201);const claim={roomId:'r',token:created.data.token};assert.equal(call('/redeem','x',claim).status,409);room.ticketPriceCents=100;assert.equal(call('/redeem','g',claim).status,403);room.ticketPriceCents=0;assert.equal(call('/redeem','g',claim).data.grantsMediaToken,false);assert.equal(call('/redeem','g',claim).status,409);});
