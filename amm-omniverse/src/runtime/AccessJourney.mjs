import {canWalk,createDistrictPlaytest} from './StreetVerseDistrictPlaytest.mjs'
import {rounds} from './DistrictRounds.mjs'

export const hub={x:0,z:0}
export function clear(layout,a,b,radius,actors=[]){
 if(!Number.isFinite(radius)||radius<0)return false
 const pad=radius-.5
 return canWalk({boxes:[...layout.boxes.map(q=>({minX:q.minX-pad,minZ:q.minZ-pad,maxX:q.maxX+pad,maxZ:q.maxZ+pad})),
 ...actors.map(q=>({minX:q.x-radius-.5,maxX:q.x+radius+.5,minZ:q.z-radius-.5,maxZ:q.z+radius+.5}))]},a,b)
}
export function district(m){
 const layout=createDistrictPlaytest(m.buildings)
 const jobs=rounds(m,layout).map(t=>{
  const lane=t.z-Math.sign(t.z)*12
  const curb={x:0,z:lane},corner={x:t.x,z:lane},door={x:t.x,z:t.z}
  const sidewalk=[curb,corner,door]
  if(!clear(layout,hub,curb,2.6)||!clear(layout,curb,corner,.85)||!clear(layout,corner,door,.85))throw Error('Route blocked')
  return {...t,curb,sidewalk,door}
 })
 if(jobs.length!==16)throw Error('Incomplete district')
 return {layout,jobs,key:'sv.access.v1.'+m.cityId+'.'+m.geometry.sha256,name:m.cityName}
}
// A pedestrian crosses at the midpoint. The shuttle waits for clearance.
export function transit(layout,curb,k,reverse=false){
 const pedestrian={x:-9+18*k,z:curb.z/2}
 const blocked=!clear(layout,hub,curb,2.6,[pedestrian])
 const progress=blocked?0:Math.max(0,(k-.7)/.3)
 const fraction=k<.7?0:Math.min(1,progress)
 return {pedestrian,blocked,bus:pathPoint([hub,curb],reverse?1-fraction:fraction)}
}
export const labels=['Board shuttle','Roll to entrance','Enter lobby','Lift to floor 2','Meet staff','Confirm task','Lift to lobby','Exit building','Return to shuttle','Ride to hub']
export function advance(s){
 if(s.done>=16)return s
 return s.stage===9?{done:s.done+1,stage:0}:{done:s.done,stage:s.stage+1}
}
export function storage(key,store){
 function read(slot){
  try{
   const raw=store.getItem(key+slot)
   if(!raw)return null
   const [seq,done,stage,check]=JSON.parse(raw)
   if(Number.isSafeInteger(seq)&&seq>0&&Number.isInteger(done)&&done>=0&&done<=16&&Number.isInteger(stage)&&stage>=0&&stage<10&&(done<16||stage===0)&&check===seq+done*17+stage*23)return {seq,done,stage}
  }catch{}
  return null
 }
 function latest(){return [read('.a'),read('.b')].filter(Boolean).sort((a,b)=>b.seq-a.seq)[0]}
 return {
  load(){const {done=0,stage=0}=latest()||{};return {done,stage}},
  save({done,stage}){
   const seq=(latest()?.seq||0)+1
   const slot=seq%2?'.a':'.b'
   try{
    store.setItem(key+slot,JSON.stringify([seq,done,stage,seq+done*17+stage*23]))
    return read(slot)?.seq===seq
   }catch{return false}
  }
 }
}
export function pathPoint(path,k){
 const lengths=path.slice(1).map((b,i)=>Math.hypot(b.x-path[i].x,b.z-path[i].z))
 let left=k*lengths.reduce((a,b)=>a+b,0)
 for(let i=0;i<lengths.length;i++){
  if(left<=lengths[i]&&lengths[i]>0){
   const a=path[i],b=path[i+1],f=left/lengths[i]
   return {x:a.x+(b.x-a.x)*f,z:a.z+(b.z-a.z)*f}
  }
  left-=lengths[i]
 }
 return path.at(-1)
}
export function installJourney(root,manifest,close){
 const {jobs,layout,key,name}=district(manifest)
 let local
 try{local=window.localStorage}catch{}
 const db=storage(key,local)
 let state=db.load(),running=false,frame=0,paused=false,start=0,elapsed=0,previous=0,slow=0,ratio=Math.min(1.5,window.devicePixelRatio||1)
 const $=id=>root.querySelector('#'+id)
 root.innerHTML=`<style>
 #access-trip{box-sizing:border-box;width:100%;max-width:100%;height:100dvh;max-height:100dvh;margin:0;border:0;padding:0;background:#071623;color:#e9fcff;font:16px system-ui}
 #access-trip *{box-sizing:border-box}
 #access-trip .trip{width:min(100%,620px);height:100%;margin:auto;padding:12px 14px max(12px,env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:9px}
 #access-trip header,#access-trip footer{display:flex;align-items:center;justify-content:space-between;gap:8px}
 #access-trip button{min-height:50px;min-width:52px;padding:8px 12px;border-radius:14px;border:1px solid #476579;color:white;background:#14334a;touch-action:manipulation;font:700 16px system-ui}
 #access-trip button:focus-visible{outline:3px solid gold}
 #access-trip #act{background:#66efd0;color:#052d30;flex:1;min-height:60px;font-size:18px}
 #access-trip #world{display:block;flex:1;width:100%;min-height:150px;background:#102839;border-radius:18px}
 #access-trip #mission{font-size:clamp(17px,4vw,24px);font-weight:750}
 #access-trip #tip{line-height:1.35;min-height:44px}
 #access-trip small{font-size:13px;color:#9ed3dc}
 #access-trip progress{width:100%;accent-color:#66efd0;height:8px}
 @media(max-height:470px) and (orientation:landscape){#access-trip .trip{max-width:none;display:grid;grid-template-columns:48% 1fr;grid-template-rows:auto auto auto 1fr auto auto}#access-trip #world{grid-column:1;grid-row:1/7;height:100%;min-height:0;min-width:0}#access-trip #tip{min-height:0}#access-trip #act{min-height:48px}}
 </style><div class="trip"><header><small id="city-title"></small><button id="exit-trip">Exit</button></header><div id="mission"></div><progress aria-label="District progress" id="meter" max="160"></progress><canvas id="world" aria-label="Step-free district route"></canvas><div id="tip" role="status"></div><small id="save"></small><footer><button id="motion" aria-pressed="false">Motion</button><button id="act"></button></footer></div>`
 const canvas=$('world'),c=canvas.getContext('2d'),act=$('act')
 $('city-title').textContent='STREETVERSE / '+name.toUpperCase()
 let reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 function motion(){ $('motion').textContent=reduced?'Instant':'Animate';$('motion').setAttribute('aria-pressed',String(reduced));$('motion').setAttribute('aria-label','Instant movement') }
 motion()
 function size(){
  canvas.width=Math.max(1,Math.round(canvas.clientWidth*ratio));canvas.height=Math.max(1,Math.round(canvas.clientHeight*ratio))
 }
 const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 const dot=(x,y,r,color)=>{c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill()}
 const line=(a,b,color,w=1)=>{c.beginPath();c.moveTo(a.x,a.z);c.lineTo(b.x,b.z);c.lineWidth=w;c.strokeStyle=color;c.stroke()}
 const text=(x,y,s,color='#fff',n=5)=>{c.font='bold '+n+'px system-ui';c.textAlign='center';c.fillStyle=color;c.fillText(s,x,y)}
 function person(x,y,chair,k){
  c.save();c.translate(x,y);const swing=Math.sin(k*25)
  if(chair){dot(-1,1,4.6,'#f6fafc');dot(-1,1,3.6,'#092938');line({x:-1,z:1},{x:-1+3*Math.cos(k*24),z:1+3*Math.sin(k*24)},'#fff',.6);dot(5,4,1.4,'#fff');rect(-3,-2,8,1.6,'#65efcc')}
  else for(const side of [-1,1])line({x:0,z:0},{x:side*(1.8+swing),z:5},'#eef7ff',1.6)
  rect(-2.4,-6,4.8,6,chair?'#5cebc6':'#ffb957');dot(0,-8,2.6,'#b97955');rect(-2.6,-10.4,5.2,1.7,'#211b29')
  line({x:1,z:-5},{x:3+swing,z:-1},'#e69970',1.4);c.restore()
 }
 function draw(k=0){
  const {done,stage:s}=state,t=jobs[Math.min(done,15)]
  const w=canvas.width,h=canvas.height,scale=Math.min(w,h)/132
  c.setTransform(1,0,0,1,0,0);rect(0,0,w,h,'#102839');c.translate(w/2,h/2);c.scale(scale,scale)
  if(s>=3&&s<=7){
   const floor=s===3?0:s===6?1-k:s===7?0:1
   const lift=s===3?k:floor
   for(const y of [-33,28]){
    rect(-57,y-19,114,39,'#22475b');rect(-57,y+20,114,2,'#7195a4')
    rect(-49,y-17,22,37,'#091d30');text(11,y-6,y<0?t.shop:'Lobby','#c5e9f0',6)
   }
   const y=28-61*lift
   rect(-48,y-16,20,35,'#257b7a');rect(-48,y-16,20,2,'#84ffdf')
   text(-38,y-6,'LIFT','#fff',4)
   person(-38,y+12,true,0)
   const npc=s===4?1-k:s===5?0:s===6?k:1
   person(-22+61*npc,-21,false,s===4||s===6?k:0)
   text(37,-48,t.person,'#ffcc78')
   text(0,61,s===3||s===6?'Step-free lift':s===7?'Lobby • Exit':'Floor 2 • Service desk')
   return
  }
  for(const b of layout.boxes){
   const x=b.minX+.5,z=b.minZ+.5
   rect(x,z,14,14,'#29495f');rect(x,z,14,2,'#426782')
   rect(x+(x>0?0:12),z+5,2,4,'#bed5d8')
  }
  rect(-5,-60,10,120,'#395361');rect(-60,-5,120,10,'#395361')
  line(hub,t.curb,'#77c6fa',1.6)
  t.sidewalk.slice(1).forEach((p,i)=>line(t.sidewalk[i],p,'#61ebce',1.8))
  dot(t.x,t.z,2.6,'#ffcd68')
  const ride=transit(layout,t.curb,k,s===9)
  const bus=s===0||s===9?ride.bus:t.curb
  if((s===0||s===9)&&running){
   person(ride.pedestrian.x,ride.pedestrian.z,false,k)
   text(0,-59,ride.blocked?'Braking • crossing occupied':k<.7?'Waiting for crossing':'Shuttle moving','#ffd288',4.4)
  }
  rect(bus.x-3,bus.z-5,6,10,'#ffbc62');rect(bus.x-2,bus.z-4,4,2,'#173145');rect(bus.x-2,bus.z+2,4,2,'#173145')
  const q=pathPoint(t.sidewalk,s===1?k:s===8?1-k:1)
  if(s!==0&&s!==9)person(q.x,q.z,true,s===1||s===8?k:0)
  else if(!running)person(bus.x+7,bus.z,true,0)
  text(0,64,done===16?'District complete':'Shuttle  /  Mint path  /  Gold entrance','#c5e8f6',4.2)
 }
 function update(){
  const {done,stage:s}=state,t=jobs[done]
  $('meter').value=done*10+s
  $('mission').textContent=t?(done+1)+'/16 · '+t.shop:'16 / 16 · District complete'
  $('tip').textContent=t?[t.task+' with '+t.person+'. Take the accessible shuttle.','Follow the mint step-free path.','You reached the gold entrance.','Board the lobby lift for floor 2.',t.person+' will come to the lift.',t.person+' is ready. '+t.task+'.','Task confirmed. Ride down to the lobby.','Leave through the level entrance.','Follow the path back to the curb.','Return to the hub to finish this stop.'][s]:'All errands complete. Your progress is saved when storage is available.'
  act.textContent=t?labels[s]:'Finish'
  draw()
 }
 function finish(){
  running=false;paused=false;frame=0;state=advance(state)
  $('save').textContent=db.save(state)?'Checkpoint saved on this device':'Session only • Storage unavailable'
  update()
 }
 function tick(now){
  if(paused||!running)return
  if(!start){start=now-elapsed;previous=now}
  if(now-previous<30){frame=requestAnimationFrame(tick);return}
  if(now-previous>65&&++slow===4&&ratio>1){ratio=1;size()}
  previous=now;elapsed=now-start
  const k=Math.min(1,elapsed/1700)
  draw(k)
  if(k>=1)finish();else frame=requestAnimationFrame(tick)
 }
 function pause(){
  if(!running||paused)return
  paused=true;cancelAnimationFrame(frame);act.textContent='Resume'
 }
 function stop(){
  cancelAnimationFrame(frame);running=false;observer.disconnect()
  document.removeEventListener('visibilitychange',hidden)
  root.removeEventListener('cancel',cancel)
  root.close();root.remove();close()
 }
 function hidden(){if(document.hidden)pause()}
 function cancel(e){e.preventDefault();stop()}
 $('exit-trip').onclick=stop
 root.addEventListener('cancel',cancel)
 document.addEventListener('visibilitychange',hidden)
 $('motion').onclick=()=>{reduced=!reduced;motion();if(reduced&&running&&!paused){cancelAnimationFrame(frame);finish()}}
 act.onclick=()=>{
  if(state.done===16){stop();return}
  if(running&&!paused){pause();return}
  const s=state.stage,t=jobs[state.done]
  if((s===0||s===9)&&!clear(layout,hub,t.curb,2.6)){ $('tip').textContent='Shuttle stopped. Route blocked.';return }
  if(reduced||[2,5,7].includes(s)){finish();return}
  if(!running)elapsed=0
  running=true;paused=false;start=0;act.textContent='Pause';frame=requestAnimationFrame(tick)
 }
 const observer=new ResizeObserver(()=>{size();draw(running?Math.min(1,elapsed/1700):0)})
 root.showModal();observer.observe(canvas);size();$('save').textContent='Progress saves after each action';update();act.focus()
}
