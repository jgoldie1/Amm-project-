'use strict';
const express=require('express'),http=require('http'),path=require('path'),fs=require('fs'),crypto=require('crypto');
const {Server}=require('socket.io');
const {requireTryammEdge}=require('./lib/tryamm-origin-shield');
const {rootSwarmShield}=require('./lib/jacobie-root-swarm-shield');
const PORT=Number(process.env.PORT||10000),APP_URL=process.env.APP_URL||`http://localhost:${PORT}`;
const ADMIN_EMAIL=(process.env.ADMIN_EMAIL||'theammonmiverse@gmail.com').toLowerCase();
const DATA_FILE=process.env.DATA_FILE||path.join(__dirname,'data','store.json');
const SESSION_TTL_MS=1000*60*60*24*14,PLATFORM_FEE_BPS=Number(process.env.PLATFORM_FEE_BPS||2500);
const app=express(),server=http.createServer(app),io=new Server(server,{cors:{origin:true,credentials:true}});
app.disable('x-powered-by');app.use(rootSwarmShield);app.use(express.json({limit:'2mb',verify:(req,_res,buf)=>{req.rawBody=Buffer.from(buf)}}));app.use(express.urlencoded({extended:false,verify:(req,_res,buf)=>{req.rawBody=Buffer.from(buf)}}));app.use(requireTryammEdge);
app.use((req,res,next)=>{res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('X-Frame-Options','SAMEORIGIN');res.setHeader('Referrer-Policy','strict-origin-when-cross-origin');res.setHeader('Permissions-Policy','camera=(self), microphone=(self), geolocation=()');next()});
app.use(express.static(path.join(__dirname,'public'),{extensions:['html']}));
function initialStore(){return{users:[],sessions:[],rooms:[],purchases:[],reports:[],events:[],tracks:[],streamEvents:[],creatorLedger:[],chartSnapshots:[],radioStations:[],radioRequests:[],radioCalls:[],radioAds:[],radioPlayEvents:[],musicLicenses:[],businessProfiles:[],businessBoosts:[],businessBoostEvents:[],marketplaceProducts:[]}}
function readStore(){try{fs.mkdirSync(path.dirname(DATA_FILE),{recursive:true});if(!fs.existsSync(DATA_FILE)){const fresh=initialStore();fs.writeFileSync(DATA_FILE,JSON.stringify(fresh,null,2));return fresh}return{...initialStore(),...JSON.parse(fs.readFileSync(DATA_FILE,'utf8'))}}catch(error){console.error('Store read failed:',error);return initialStore()}}
let store=readStore(),writeQueue=Promise.resolve();
function saveStore(){writeQueue=writeQueue.then(async()=>{const temp=`${DATA_FILE}.tmp`;await fs.promises.writeFile(temp,JSON.stringify(store,null,2));await fs.promises.rename(temp,DATA_FILE)}).catch(error=>console.error('Store write failed:',error));return writeQueue}
const id=prefix=>`${prefix}_${crypto.randomBytes(12).toString('hex')}`,clean=(value,max=120)=>String(value||'').trim().slice(0,max);
const publicUser=user=>user&&({id:user.id,email:user.email,displayName:user.displayName,role:user.role,isCreator:user.isCreator,balanceCents:user.balanceCents||0,createdAt:user.createdAt});
function passwordHash(password,salt=crypto.randomBytes(16).toString('hex')){return`${salt}:${crypto.scryptSync(password,salt,64).toString('hex')}`}
function passwordValid(password,stored){try{const[salt,hash]=stored.split(':');return crypto.timingSafeEqual(Buffer.from(hash,'hex'),Buffer.from(passwordHash(password,salt).split(':')[1],'hex'))}catch{return false}}
function bearer(req){const value=req.headers.authorization||'';return value.startsWith('Bearer ')?value.slice(7):''}
function userFromToken(token){const session=store.sessions.find(s=>s.token===token&&s.expiresAt>Date.now());return session&&store.users.find(u=>u.id===session.userId)}
function auth(req,res,next){const user=userFromToken(bearer(req));if(!user)return res.status(401).json({error:'Sign in required'});req.user=user;next()}
function admin(req,res,next){if(req.user.role!=='admin')return res.status(403).json({error:'Admin access required'});next()}
function createSession(userId){store.sessions=store.sessions.filter(s=>s.expiresAt>Date.now());const session={token:crypto.randomBytes(32).toString('hex'),userId,expiresAt:Date.now()+SESSION_TTL_MS};store.sessions.push(session);return session}
app.get('/api/health',(_req,res)=>res.json({ok:true,service:'TryAMM Creator Live + Music',version:require('./package.json').version,commit:process.env.RENDER_GIT_COMMIT||null,users:store.users.length,rooms:store.rooms.filter(r=>r.status==='live').length,tracks:store.tracks.length,stripeConfigured:Boolean(process.env.STRIPE_SECRET_KEY),time:new Date().toISOString()}));
app.post('/api/auth/register',async(req,res)=>{const email=clean(req.body.email,200).toLowerCase(),displayName=clean(req.body.displayName,60),password=String(req.body.password||'');if(!/^\S+@\S+\.\S+$/.test(email))return res.status(400).json({error:'Enter a valid email'});if(displayName.length<2)return res.status(400).json({error:'Display name is required'});if(password.length<10)return res.status(400).json({error:'Password must be at least 10 characters'});if(store.users.some(u=>u.email===email))return res.status(409).json({error:'Account already exists'});const user={id:id('usr'),email,displayName,passwordHash:passwordHash(password),role:email===ADMIN_EMAIL?'admin':'member',isCreator:false,balanceCents:0,createdAt:new Date().toISOString()};store.users.push(user);const session=createSession(user.id);await saveStore();res.status(201).json({token:session.token,user:publicUser(user)})});
app.post('/api/auth/login',async(req,res)=>{const email=clean(req.body.email,200).toLowerCase(),user=store.users.find(u=>u.email===email);if(!user||!passwordValid(String(req.body.password||''),user.passwordHash))return res.status(401).json({error:'Invalid email or password'});const session=createSession(user.id);await saveStore();res.json({token:session.token,user:publicUser(user)})});
app.get('/api/me',auth,(req,res)=>res.json({user:publicUser(req.user)}));
app.post('/api/auth/logout',auth,async(req,res)=>{store.sessions=store.sessions.filter(s=>s.token!==bearer(req));await saveStore();res.json({ok:true})});
app.post('/api/creator/apply',auth,async(req,res)=>{req.user.isCreator=true;req.user.creatorBio=clean(req.body.bio,500);req.user.creatorCategory=clean(req.body.category,80)||'Creator';req.user.creatorApprovedAt=new Date().toISOString();await saveStore();res.json({user:publicUser(req.user),message:'Creator tools activated'})});
app.get('/api/rooms',(_req,res)=>res.json({rooms:store.rooms.filter(r=>r.status==='live').map(r=>({id:r.id,title:r.title,category:r.category,hostName:r.hostName,hostId:r.hostId,hostStatus:r.hostStatus||'live',breakEndsAt:r.breakEndsAt||null,viewerCount:io.sockets.adapter.rooms.get(`room:${r.id}`)?.size||0,ticketPriceCents:r.ticketPriceCents,startedAt:r.startedAt}))}));
app.post('/api/rooms',auth,async(req,res)=>{if(!req.user.isCreator&&req.user.role!=='admin')return res.status(403).json({error:'Activate creator tools first'});if(!req.body.rulesAccepted)return res.status(400).json({error:'Accept the Community Rules before going live'});const room={id:id('room'),hostId:req.user.id,hostName:req.user.displayName,title:clean(req.body.title,100)||`${req.user.displayName} Live`,category:clean(req.body.category,60)||'Community',ticketPriceCents:Math.max(0,Math.min(100000,Number(req.body.ticketPriceCents||0))),audience:clean(req.body.audience,30)||'general',status:'live',hostStatus:'live',breakEndsAt:null,startedAt:new Date().toISOString(),endedAt:null,hearts:0,giftsCents:0};store.rooms.push(room);await saveStore();io.emit('rooms:changed');res.status(201).json({room})});
app.post('/api/rooms/:roomId/end',auth,async(req,res)=>{const room=store.rooms.find(r=>r.id===req.params.roomId);if(!room)return res.status(404).json({error:'Room not found'});if(room.hostId!==req.user.id&&req.user.role!=='admin')return res.status(403).json({error:'Not permitted'});room.status='ended';room.endedAt=new Date().toISOString();await saveStore();io.to(`room:${room.id}`).emit('room:ended');io.emit('rooms:changed');res.json({ok:true})});
app.post('/api/rooms/:roomId/heart',auth,async(req,res)=>{const room=store.rooms.find(r=>r.id===req.params.roomId&&r.status==='live');if(!room)return res.status(404).json({error:'Live room not found'});room.hearts+=1;await saveStore();io.to(`room:${room.id}`).emit('heart',room.hearts);res.json({hearts:room.hearts})});
const GIFT_CATALOG={applause:99,rose:199,crown:499,lion:999,kingdom:2499};app.get('/api/gifts',(_req,res)=>res.json({gifts:GIFT_CATALOG}));
app.post('/api/rooms/:roomId/gifts',auth,async(req,res)=>{const room=store.rooms.find(r=>r.id===req.params.roomId&&r.status==='live');if(!room)return res.status(404).json({error:'Live room not found'});const gift=clean(req.body.gift,30).toLowerCase(),amountCents=GIFT_CATALOG[gift];if(!amountCents)return res.status(400).json({error:'Unknown gift'});const host=store.users.find(u=>u.id===room.hostId),platformFeeCents=Math.round(amountCents*PLATFORM_FEE_BPS/10000),creatorCents=amountCents-platformFeeCents;if(host)host.balanceCents=(host.balanceCents||0)+creatorCents;room.giftsCents+=amountCents;const purchase={id:id('pay'),kind:'gift',status:'recorded',buyerId:req.user.id,creatorId:room.hostId,roomId:room.id,item:gift,amountCents,platformFeeCents,creatorCents,createdAt:new Date().toISOString()};store.purchases.push(purchase);await saveStore();io.to(`room:${room.id}`).emit('gift',{gift,from:req.user.displayName,amountCents,total:room.giftsCents});res.status(201).json({purchase})});
app.post('/api/checkout',auth,async(req,res)=>{if(!process.env.STRIPE_SECRET_KEY)return res.status(503).json({error:'Stripe is not configured yet',code:'STRIPE_NOT_CONFIGURED',required:['STRIPE_SECRET_KEY','STRIPE_WEBHOOK_SECRET','APP_URL']});const Stripe=require('stripe'),stripe=new Stripe(process.env.STRIPE_SECRET_KEY),room=store.rooms.find(r=>r.id===clean(req.body.roomId,80));if(!room)return res.status(404).json({error:'Room not found'});const amount=room.ticketPriceCents||1000,checkout=await stripe.checkout.sessions.create({mode:'payment',customer_email:req.user.email,line_items:[{quantity:1,price_data:{currency:'usd',unit_amount:amount,product_data:{name:`TryAMM: ${room.title}`}}}],metadata:{roomId:room.id,buyerId:req.user.id,creatorId:room.hostId},success_url:`${APP_URL}/?payment=success`,cancel_url:`${APP_URL}/?payment=cancelled`});res.json({url:checkout.url})});
app.get('/api/admin/summary',auth,admin,(_req,res)=>{const gross=store.purchases.reduce((s,p)=>s+p.amountCents,0),fees=store.purchases.reduce((s,p)=>s+p.platformFeeCents,0);res.json({users:store.users.length,creators:store.users.filter(u=>u.isCreator).length,liveRooms:store.rooms.filter(r=>r.status==='live').length,tracks:store.tracks.length,purchases:store.purchases.length,grossCents:gross,platformRevenueCents:fees,reports:store.reports.filter(r=>r.status==='open').length})});
app.post('/api/reports',auth,async(req,res)=>{const report={id:id('rpt'),reporterId:req.user.id,roomId:clean(req.body.roomId,80),reason:clean(req.body.reason,300),status:'open',createdAt:new Date().toISOString()};if(!report.reason)return res.status(400).json({error:'Reason is required'});store.reports.push(report);await saveStore();res.status(201).json({report})});
const {createOmniNewsOracleManager}=require('./lib/omni-news-oracle-manager');
const {registerOmniNewsOracleRoutes}=require('./lib/omni-news-oracle-routes');
const {registerQuantumCrawlerRoutes}=require('./lib/quantum-crawler-routes');
const omniNewsOracleManager=createOmniNewsOracleManager();
registerOmniNewsOracleRoutes({app,manager:omniNewsOracleManager,auth,admin});
registerQuantumCrawlerRoutes({app,manager:omniNewsOracleManager,auth,admin});
require('./music-api')({app,auth,clean,id,getStore:()=>store,saveStore,io});
require('./lib/omniverse-radio-routes')({app,auth,clean,id,getStore:()=>store,saveStore,io});
require('./lib/daily-business-boost-routes')({app,auth,clean,id,getStore:()=>store,saveStore,io});

let livePromotionStorage=null;
if(process.env.HOLO_LIVE_PROMOTIONS_PILOT==='true'&&process.env.HOLO_LIVE_PROMOTIONS_SINGLE_INSTANCE==='true'){
 try{
  const file=process.env.HOLO_LIVE_PROMOTIONS_FILE;
  if(typeof file!=='string'||!path.isAbsolute(file))throw Error('Private absolute file required');
  const publicRoot=fs.realpathSync(path.join(__dirname,'public'));
  const dir=fs.realpathSync(path.dirname(file));
  const resolved=path.join(dir,path.basename(file));
  if(dir===publicRoot||dir.startsWith(publicRoot+path.sep)||resolved===path.resolve(DATA_FILE)||(fs.existsSync(resolved)&&fs.lstatSync(resolved).isSymbolicLink()))throw Error('Private separate file required');
  livePromotionStorage=require('./lib/holo-live-promotion-storage').openPromotionStorage(resolved);
 }catch{console.error('LIVE promotion storage unavailable; pilot disabled');}
}
require('./lib/holo-live-promotions').registerLivePromotions({app,auth,getStore:()=>store,enabled:Boolean(livePromotionStorage),storage:livePromotionStorage});
require('./lib/crossverse-live-invite-routes').registerCrossVerseLiveInvites({app,auth,getStore:()=>store,enabled:process.env.CROSSVERSE_ARENA_PILOT==='true'});

require('./lib/financial-marketplace-routes')({app,getStore:()=>store});

const {registerFaithVerseCommerce}=require('./lib/faithverse-commerce-routes');
// Reuse TRYAMM's existing account sessions; a verified Supabase session may also authenticate.
// Never trust browser-supplied email or user ID.
async function faithverseAuth(req,res,next){
 const token=bearer(req);
 const local=userFromToken(token);
 if(local){req.user=local;return next()}
 if(!token||token.length>5000||!process.env.SUPABASE_URL||!process.env.SUPABASE_SERVICE_ROLE_KEY)return res.status(401).json({ok:false,code:'SIGN_IN_REQUIRED'});
 try{
  const url=new URL('/auth/v1/user',process.env.SUPABASE_URL);
  if(url.protocol!=='https:')return res.status(503).json({ok:false,code:'AUTH_PROVIDER_NOT_CONFIGURED'});
  const response=await fetch(url,{headers:{apikey:process.env.SUPABASE_SERVICE_ROLE_KEY,Authorization:'Bearer '+token},signal:AbortSignal.timeout(5000)});
  if(!response.ok)return res.status(401).json({ok:false,code:'INVALID_ACCOUNT_SESSION'});
  const user=await response.json();
  if(!/^[0-9a-f-]{36}$/.test(String(user?.id||''))||typeof user.email!=='string'||!user.email_confirmed_at)return res.status(401).json({ok:false,code:'VERIFIED_ACCOUNT_REQUIRED'});
  req.user={id:'sb_'+user.id,email:user.email.toLowerCase(),role:'member'};
  return next();
 }catch{return res.status(503).json({ok:false,code:'AUTH_PROVIDER_UNAVAILABLE'})}
}
registerFaithVerseCommerce({app,auth:faithverseAuth,getStore:()=>store,saveStore});

if(process.env.HOLOCONNECT_PILOT==='true') require('./lib/holoconnect-signaling').registerHoloConnect(io,{authenticate:socket=>userFromToken(socket.handshake.auth?.token||'')});
io.use((socket,next)=>{const user=userFromToken(socket.handshake.auth?.token||'');if(!user)return next(new Error('unauthorized'));socket.user=user;next()});
// FaithVerse co-op is a separate account-authenticated namespace, disabled until age-policy review.
require('./lib/faithverse-realtime-room').registerFaithVerseRealtime(io,{authenticate:socket=>userFromToken(socket.handshake.auth?.token||'')});
io.on('connection',socket=>{socket.on('room:join',({roomId})=>{const room=store.rooms.find(r=>r.id===roomId&&r.status==='live');if(!room)return socket.emit('error:message','Room is unavailable');socket.join(`room:${roomId}`);socket.data.roomId=roomId;socket.to(`room:${roomId}`).emit('peer:joined',{socketId:socket.id,name:socket.user.displayName});io.to(`room:${roomId}`).emit('viewer:count',io.sockets.adapter.rooms.get(`room:${roomId}`)?.size||0)});socket.on('chat',({roomId,message})=>{const text=clean(message,500);if(text)io.to(`room:${roomId}`).emit('chat',{id:id('msg'),from:socket.user.displayName,text,at:Date.now()})});socket.on('webrtc:offer',({to,offer})=>io.to(to).emit('webrtc:offer',{from:socket.id,offer}));socket.on('webrtc:answer',({to,answer})=>io.to(to).emit('webrtc:answer',{from:socket.id,answer}));socket.on('webrtc:ice',({to,candidate})=>io.to(to).emit('webrtc:ice',{from:socket.id,candidate}));socket.on('disconnect',()=>{const roomId=socket.data.roomId;if(roomId)io.to(`room:${roomId}`).emit('viewer:count',io.sockets.adapter.rooms.get(`room:${roomId}`)?.size||0)})});
app.use('/api',(_req,res)=>res.status(404).json({error:'API route not found'}));app.get(/^\/(?:stubbs-security-training|stubbs-security-academy)\.html$/, (req,res)=>{const file=path.join(__dirname,'public',path.basename(req.path));if(!fs.existsSync(file))return res.status(404).type('text/plain').send('Security business page is not included in this deployment.');return res.sendFile(file)});app.get('*',(_req,res)=>res.sendFile(path.join(__dirname,'public','index.html')));app.use((error,_req,res,_next)=>{console.error(error);res.status(error.status||500).json({error:error.message||'Server error'})});server.listen(PORT,()=>console.log(`TryAMM running on port ${PORT}`));