'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {registerLivePromotions}=require('../lib/holo-live-promotions');
function setup(enabled=true,storage=null){
 const routes=new Map(),store={rooms:[{id:'r',hostId:'h',status:'live'}],businessProfiles:[{id:'b',ownerId:'o',status:'active',name:'Shop'}]};let clock=1000;
 const app={get:(p,...f)=>routes.set('GET '+p,f),post:(p,...f)=>routes.set('POST '+p,f)};
 registerLivePromotions({app,auth:(q,s,n)=>q.user?n():s.status(401).json({}),getStore:()=>store,enabled,storage,now:()=>clock});
 const call=(method,path,user,body={},id)=>{let status=200,data;const q={user:user?{id:user}:null,body,params:{id},query:{}},s={status(n){status=n;return this},json(d){data=d;return this}};const fs=routes.get(method+' /api/holo-live/promotions'+path);let i=0;const next=()=>fs[i++](q,s,next);next();return {status,data};};
 return {call,store,expire:()=>{clock+=3600001;}};
}
const payload={businessId:'b',roomId:'r',headline:'Sponsor',offer:'Visit our shop',kind:'esports-sponsor'};
test('disabled by default configuration',()=>assert.equal(setup(false).call('GET','').status,503));
test('owner and authenticated creation',()=>{const {call}=setup();assert.equal(call('POST','',null,payload).status,401);assert.equal(call('POST','','other',payload).status,403);assert.equal(call('POST','','o',payload).status,201);});
test('host approval and disclosure',()=>{const {call}=setup();const id=call('POST','','o',payload).data.id;assert.equal(call('GET','').data.campaigns.length,0);assert.equal(call('POST','/:id/approve','o',{acceptSponsoredDisclosure:true},id).status,403);assert.equal(call('POST','/:id/approve','h',{},id).status,409);assert.equal(call('POST','/:id/approve','h',{acceptSponsoredDisclosure:true},id).status,200);assert.equal(call('GET','').data.campaigns.length,1);});
test('unique engagement, no sales or payouts, scoped management',()=>{const {call}=setup();const id=call('POST','','o',payload).data.id;call('POST','/:id/approve','h',{acceptSponsoredDisclosure:true},id);assert.equal(call('POST','/:id/engagement','v',{type:'conversion',valueCents:99999},id).status,400);assert.equal(call('POST','/:id/engagement','v',{type:'offer-interest'},id).data.verifiedSale,false);assert.equal(call('POST','/:id/engagement','v',{type:'offer-interest'},id).data.duplicate,true);assert.equal(call('GET','/manage','v').data.campaigns.length,0);assert.equal(call('GET','/manage','o').data.campaigns[0].engagement['offer-interest'],1);});
test('expired, ended, stopped campaigns disappear',()=>{const x=setup(),{call}=x;const id=call('POST','','o',payload).data.id;call('POST','/:id/approve','h',{acceptSponsoredDisclosure:true},id);x.store.rooms[0].status='ended';assert.equal(call('GET','').data.campaigns.length,0);x.store.rooms[0].status='live';assert.equal(call('POST','/:id/stop','v',{},id).status,403);assert.equal(call('POST','/:id/stop','o',{},id).status,200);assert.equal(call('GET','').data.campaigns.length,0);const id2=call('POST','','o',payload).data.id;call('POST','/:id/approve','h',{acceptSponsoredDisclosure:true},id2);x.expire();assert.equal(call('GET','').data.campaigns.length,0);});

test('private file restores promotions and dedup after restart',()=>{
 const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
 const {openPromotionStorage}=require('../lib/holo-live-promotion-storage');
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'tryamm-promo-')),file=path.join(dir,'state.json');
 try{
 const {call}=setup(true,openPromotionStorage(file));const id=call('POST','','o',payload).data.id;
 call('POST','/:id/approve','h',{acceptSponsoredDisclosure:true},id);call('POST','/:id/engagement','v',{type:'offer-interest'},id);
 const restored=setup(true,openPromotionStorage(file)).call;assert.equal(restored('GET','').data.campaigns[0].id,id);
 assert.equal(restored('POST','/:id/engagement','v',{type:'offer-interest'},id).data.duplicate,true);
 fs.writeFileSync(file,'broken');assert.throws(()=>openPromotionStorage(file));
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
});
test('failed write does not acknowledge or retain a campaign',()=>{
 const {call}=setup(true,{initial:{campaigns:[],events:[]},write(){throw Error('disk full');}});
 assert.equal(call('POST','','o',payload).status,503);assert.equal(call('GET','/manage','o').data.campaigns.length,0);
});
