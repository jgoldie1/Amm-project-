'use strict';
const {createArenaInviteStore}=require('./crossverse-arena-invite');
function registerCrossVerseLiveInvites({app,auth,getStore,enabled=false,invites=createArenaInviteStore()}){
 const base='/api/crossverse/arena/invites';
 const gate=(q,s,next)=>enabled?next():s.status(503).json({error:'Arena pilot disabled'});
 const room=id=>getStore().rooms.find(r=>r.id===id&&r.status==='live'&&r.ticketPriceCents===0);
 app.post(base,gate,auth,(q,s)=>{
  const r=room(q.body?.roomId),guestId=q.body?.guestId;
  if(!r||r.hostId!==q.user.id)return s.status(403).json({error:'Free live room host required'});
  if(!getStore().users.some(u=>u.id===guestId&&u.isCreator===true))return s.status(400).json({error:'Invited creator account required'});
  try{return s.status(201).json(invites.issue({room:r,hostId:q.user.id,guestId}));}catch{return s.status(409).json({error:'Invitation unavailable'});}
 });
 app.post(base+'/redeem',gate,auth,(q,s)=>{
  const r=room(q.body?.roomId);
  if(!r||q.user.isCreator!==true)return s.status(403).json({error:'Free live room and creator account required'});
  try{return s.json(invites.redeem({token:q.body?.token,guestId:q.user.id,room:r}));}catch{return s.status(409).json({error:'Invitation unavailable'});}
 });
}
module.exports={registerCrossVerseLiveInvites};
