'use strict';
const {randomUUID}=require('node:crypto');
function registerLivePromotions({app,auth,getStore,enabled=false,now=Date.now,storage=null}){
 const campaigns=new Map(storage?.initial.campaigns||[]),events=new Map(storage?.initial.events||[]),base='/api/holo-live/promotions';
 const fail=(res,n,error)=>res.status(n).json({error});
 const commit=(map,key,value,res)=>{const old=map.get(key),had=map.has(key);map.set(key,value);try{storage?.write(campaigns,events);return true;}catch{if(had)map.set(key,old);else map.delete(key);fail(res,503,'Promotion storage unavailable');return false;}};
 const gate=(_req,res,next)=>enabled?next():fail(res,503,'Pilot disabled');
 const room=c=>getStore().rooms.find(r=>r.id===c.roomId&&r.status==='live');
 const business=c=>getStore().businessProfiles.find(b=>b.id===c.businessId&&b.status==='active');
 const active=c=>c.status==='approved'&&c.endsAt>now()&&room(c)&&business(c);
 const view=c=>({id:c.id,roomId:c.roomId,businessName:business(c)?.name||'',headline:c.headline,offer:c.offer,kind:c.kind,endsAt:c.endsAt,disclosure:'Sponsored promotion — preview',cashReward:false,verifiedSales:null});
 const str=(x,n)=>typeof x==='string'?x.trim().slice(0,n):'';
 const owner=(c,u)=>Boolean(u?.id&&c.ownerId===u.id);
 const host=(c,u)=>Boolean(u?.id&&room(c)?.hostId===u.id);
 app.get(base+'/status',(_q,s)=>s.json({enabled,durable:Boolean(storage),storageMode:storage?'single-instance-file':'memory-test-only',automaticPublishing:false,headsetCertified:false,payments:false,channels:['native-share','copy-link','manual-social']}));
 app.get(base,gate,(q,s)=>s.json({campaigns:[...campaigns.values()].filter(c=>active(c)&&(!q.query.roomId||q.query.roomId===c.roomId)&&(!q.query.campaignId||q.query.campaignId===c.id)).map(view)}));
 app.post(base,gate,auth,(q,s)=>{
  const b=q.body||{},c={id:randomUUID(),businessId:b.businessId,roomId:b.roomId,ownerId:q.user?.id,headline:str(b.headline,100),offer:str(b.offer,240),kind:b.kind||'mission',status:'pending',endsAt:now()+3600000};
  if(!room(c)||!business(c))return fail(s,404,'Active business and room required');
  if(!c.ownerId||business(c).ownerId!==c.ownerId)return fail(s,403,'Business owner required');
  if(!c.headline||!c.offer||!['mission','flash-offer','esports-sponsor'].includes(c.kind))return fail(s,400,'Invalid promotion');
  if(campaigns.size>=250||[...campaigns.values()].filter(x=>x.ownerId===c.ownerId).length>=10)return fail(s,429,'Pilot capacity reached');
  if(!commit(campaigns,c.id,c,s))return;return s.status(201).json({id:c.id,status:c.status});
 });
 app.get(base+'/manage',gate,auth,(q,s)=>s.json({campaigns:[...campaigns.values()].filter(c=>owner(c,q.user)||host(c,q.user)).map(c=>({...view(c),status:c.endsAt<=now()?'expired':c.status,engagement:[...events.values()].filter(e=>e.id===c.id).reduce((a,e)=>(a[e.type]=(a[e.type]||0)+1,a),{})}))}));
 app.post(base+'/:id/approve',gate,auth,(q,s)=>{
  const c=campaigns.get(q.params.id);
  if(!c||!room(c)||!business(c)||c.endsAt<=now())return fail(s,404,'Active campaign required');
  if(!host(c,q.user))return fail(s,403,'Room host required');
  if(c.status!=='pending'||q.body?.acceptSponsoredDisclosure!==true)return fail(s,409,'Pending campaign and explicit disclosure consent required');
  const approved={...c,status:'approved'};if(!commit(campaigns,c.id,approved,s))return;return s.json({campaign:view(approved)});
 });
 app.post(base+'/:id/stop',gate,auth,(q,s)=>{
  const c=campaigns.get(q.params.id);
  if(!c)return fail(s,404,'Campaign not found');
  if(!owner(c,q.user)&&!host(c,q.user))return fail(s,403,'Owner or host required');
  if(!commit(campaigns,c.id,{...c,status:'stopped'},s))return;return s.json({status:'stopped'});
 });
 app.post(base+'/:id/engagement',gate,auth,(q,s)=>{
  const c=campaigns.get(q.params.id),type=q.body?.type;
  if(!c||!active(c))return fail(s,404,'Active campaign required');
  if(!['offer-interest','share-intent'].includes(type))return fail(s,400,'Unsupported event');
  if(!q.user?.id)return fail(s,401,'Sign in required');
  const key=JSON.stringify([c.id,q.user.id,type]);
  if(events.has(key))return s.json({recorded:false,duplicate:true,verifiedSale:false});
  if(events.size>=10000)return fail(s,429,'Pilot capacity reached');
  if(!commit(events,key,{id:c.id,type},s))return;return s.status(201).json({recorded:true,verifiedSale:false});
 });
}
module.exports={registerLivePromotions};
