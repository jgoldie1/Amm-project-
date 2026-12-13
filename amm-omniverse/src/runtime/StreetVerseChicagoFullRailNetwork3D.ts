import * as THREE from 'three'
type LineDef={id:string;name:string;color:number;mode:'subway'|'elevated'|'surface';z:number;y:number;length:number}
const LINES:LineDef[]=[{id:'red',name:'RED LINE',color:0xc60c30,mode:'subway',z:-86,y:-5,length:210},{id:'blue',name:'BLUE LINE',color:0x00a1de,mode:'subway',z:-102,y:-6,length:230},{id:'brown',name:'BROWN LINE',color:0x62361b,mode:'elevated',z:-54,y:9,length:190},{id:'green',name:'GREEN LINE',color:0x009b3a,mode:'elevated',z:58,y:9,length:210},{id:'orange',name:'ORANGE LINE',color:0xf9461c,mode:'elevated',z:78,y:8,length:210},{id:'pink',name:'PINK LINE',color:0xe27ea6,mode:'elevated',z:18,y:8,length:190},{id:'purple',name:'PURPLE LINE',color:0x522398,mode:'elevated',z:-70,y:10,length:180},{id:'yellow',name:'YELLOW LINE',color:0xf9e300,mode:'surface',z:-118,y:.7,length:150}]
// Synthetic station positions use the same coordinates as the visible platforms.
export function chicagoRailStations(lineId:string){
 const line=LINES.find(l=>l.id===lineId)
 if(!line)return []
 const stations:{index:number;platformX:number;trainX:number}[]=[]
 const subway=line.mode==='subway',min=-line.length/2+3,max=line.length/2-21
 for(let x=-line.length/2+(subway?10:18);x<line.length/2;x+=subway?28:42){
  stations.push({index:stations.length,platformX:x,trainX:Math.max(min,Math.min(max,x-9))})
 }
 return stations
}
export function advanceChicagoRailPosition(x:number,speed:number,dt:number,length:number,targetX:number|null){
 if(![x,speed,dt,length].every(Number.isFinite)||speed<0||dt<0||length<48||targetX!==null&&!Number.isFinite(targetX))throw new Error('Invalid simulated rail motion')
 const min=-length/2+3,max=length/2-21
 const current=Math.max(min,Math.min(max,x))
 const target=targetX===null?max:Math.max(min,Math.min(max,targetX))
 const distance=target-current,step=Math.min(Math.abs(distance),speed*Math.min(dt,.05))
 const next=current+Math.sign(distance)*step
 const stopped=Math.abs(target-next)<1e-8
 return {x:next,speed:stopped?0:speed,stopped}
}
const mat=(color:number,metal=.35)=>new THREE.MeshStandardMaterial({color,roughness:.58,metalness:metal})
const box=(p:THREE.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,m:THREE.Material)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;p.add(o);return o}
const label=(p:THREE.Object3D,text:string,x:number,y:number,z:number,color:number)=>{const c=document.createElement('canvas');c.width=512;c.height=96;const g=c.getContext('2d');if(g){g.fillStyle='#111';g.fillRect(0,0,512,96);g.fillStyle='#fff';g.font='900 34px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText(text,256,48);g.strokeStyle=`#${color.toString(16).padStart(6,'0')}`;g.lineWidth=10;g.strokeRect(2,2,508,92)}const t=new THREE.CanvasTexture(c);const m=new THREE.Mesh(new THREE.PlaneGeometry(9,1.7),new THREE.MeshBasicMaterial({map:t,transparent:true}));m.position.set(x,y,z);p.add(m)}
const person=(color:number)=>{const g=new THREE.Group();const skin=mat([0x5b3525,0x7a4d34,0xa86f4b,0xc88c68,0xe0ae89][Math.floor(Math.random()*5)],.05);box(g,0,1.1,0,.55,1.25,.35,mat(color,.05));const h=new THREE.Mesh(new THREE.SphereGeometry(.22,8,8),skin);h.position.y=1.95;g.add(h);return g}
const makeTrain=(color:number)=>{const g=new THREE.Group();g.userData.doorsOpen=false;for(let i=0;i<4;i++){const car=new THREE.Group();car.position.x=i*6;box(car,0,0,0,5.5,3,2.7,mat(0xb8bec4,.55));box(car,0,.1,-1.39,5,.35,.08,mat(color,.25));const dl=box(car,-1.15,0,-1.43,1.05,2.05,.06,mat(0x252a30,.35));const dr=box(car,1.15,0,-1.43,1.05,2.05,.06,mat(0x252a30,.35));dl.userData.doorSide=-1;dl.userData.doorClosedX=dl.position.x;dr.userData.doorSide=1;dr.userData.doorClosedX=dr.position.x;g.add(car)}const headL=new THREE.PointLight(0xfff2c2,1.2,14,2);headL.position.set(11.5,.4,-1.1);const headR=headL.clone();headR.position.z=1.1;g.add(headL,headR);const brakeL=new THREE.PointLight(0xff1f2f,.7,8,2);brakeL.position.set(-3,.3,-1.05);const brakeR=brakeL.clone();brakeR.position.z=1.05;g.add(brakeL,brakeR);g.userData.brakeLights=[brakeL,brakeR];return g}
function setTrainDoorPose(group:THREE.Group,open:boolean){group.userData.doorsOpen=open;group.traverse(o=>{const side=o.userData?.doorSide,closed=o.userData?.doorClosedX;if((side===-1||side===1)&&Number.isFinite(closed))o.position.x=closed+(open?side*.38:0)})}
export function addStreetVerseChicagoFullRailNetwork3D(scene:THREE.Scene,options:{lineIds?:readonly string[];mobilePreview?:boolean}={}){
 const selected=options.lineIds===undefined?LINES:LINES.filter(line=>options.lineIds!.includes(line.id));
 if(!selected.length||options.lineIds!==undefined&&new Set(options.lineIds).size!==selected.length)throw new Error('Invalid Chicago rail line selection');
 const mobilePreview=options.mobilePreview===true;
 const root=new THREE.Group();root.name='streetverse-chicago-full-rail-network';scene.add(root)
 const trains:{g:THREE.Group;line:LineDef;phase:number;manual:boolean;doors:boolean;targetX:number|null;speed:number;disabled:boolean;throttle:number;brake:number;station?:string}[]=[]
 const crowds=new Map<string,THREE.Group[]>(), onboard=new Map<string,THREE.Group[]>()
 selected.forEach((line,idx)=>{const g=new THREE.Group();root.add(g);if(line.mode==='subway'){box(g,0,line.y,line.z,line.length,7,18,mat(0x25282d,.05));box(g,0,line.y+3.1,line.z,line.length,.35,11,mat(0x3d4248,.45));for(let x=-line.length/2+10;x<line.length/2;x+=28){box(g,x,line.y+1.1,line.z-5.2,18,.5,3.2,mat(0x666a6f,.2));label(g,`${line.name} • SUBWAY`,x,line.y+4.5,line.z-7,line.color)}}else{for(let x=-line.length/2;x<=line.length/2;x+=12)box(g,x,line.y/2,line.z,.6,line.y,.6,mat(0x3d444d,.7));box(g,0,line.y,line.z,line.length,.5,5.5,mat(0x4b5158,.7));for(let x=-line.length/2+18;x<line.length/2;x+=42){box(g,x,line.y+.8,line.z-3,22,.4,4.5,mat(0x666a6f,.3));label(g,line.name,x,line.y+3,line.z-5.4,line.color)}}for(const dz of [-1.2,1.2])box(g,0,line.y+.55,line.z+dz,line.length,.16,.16,mat(0x222,.9));for(let x=-line.length/2+16;x<line.length/2;x+=36){const pole=box(g,x,line.y+2.2,line.z+3.2,.2,4.2,.2,mat(0x222,.7));const signal=new THREE.PointLight(0x21d65b,.8,10,2);signal.position.set(x,line.y+4.2,line.z+3.2);if(!mobilePreview)g.add(signal);pole.userData.signal=signal}const train=makeTrain(line.color);train.position.set(-line.length/2+12,line.y+1.9,line.z);if(mobilePreview)train.traverse(o=>{if(o instanceof THREE.PointLight)o.visible=false});root.add(train);trains.push({g:train,line,phase:idx*23,manual:false,doors:false,targetX:null,speed:8,disabled:false,throttle:0,brake:0});const people:THREE.Group[]=[];for(let i=0;i<(mobilePreview?4:14);i++){const p=person([0x2f6fb3,0xb84f70,0x4b9a63,0xd48a3d,0x7454b6,0x3ca8a1][i%6]);p.position.set(-line.length/2+20+(i%7)*7,line.y+1.2,line.z-4.4+(i%2)*1.3);root.add(p);people.push(p)}crowds.set(line.id,people);onboard.set(line.id,[])})
 const active=(id?:string)=>trains.find(t=>t.line.id===id)
 const animateCrowd=(lineId:string,trainX:number,boarding:boolean)=>{const ps=crowds.get(lineId)||[];ps.forEach((p,i)=>{p.userData.boarding=boarding;p.userData.baseX=p.position.x;p.userData.targetX=boarding?trainX-6+(i%4)*3:p.position.x+(i%2?7:-7)})}
 const boardVisible=(t:ReturnType<typeof active>)=>{if(!t)return;const ps=crowds.get(t.line.id)||[], riders=onboard.get(t.line.id)||[];while(ps.length&&riders.length<8){const p=ps.shift()!;root.remove(p);p.position.set(-5+(riders.length%4)*3,0.1,(riders.length%2?-.65:.65));p.scale.setScalar(.82);t.g.add(p);riders.push(p)}onboard.set(t.line.id,riders);window.dispatchEvent(new CustomEvent('tryamm:transit-onboard-riders',{detail:{lineId:t.line.id,count:riders.length}}))}
 const evacuateVisible=(t:ReturnType<typeof active>)=>{if(!t)return;const riders=onboard.get(t.line.id)||[], ps=crowds.get(t.line.id)||[];riders.splice(0).forEach((p,i)=>{t.g.remove(p);p.scale.setScalar(1);p.position.set(t.g.position.x-4+i*1.4,t.line.y+1.2,t.line.z-4.5);root.add(p);p.userData.targetX=t.g.position.x+(i%2?14:-14);ps.push(p)});onboard.set(t.line.id,[])}
 const emitState=(t:NonNullable<ReturnType<typeof active>>,extra:any={})=>window.dispatchEvent(new CustomEvent('tryamm:l-train-state',{detail:{lineId:t.line.id,x:t.g.position.x,speed:t.speed,doorsOpen:t.doors,throttle:t.throttle,brake:t.brake,disabled:t.disabled,onboard:(onboard.get(t.line.id)||[]).length,distanceToStation:t.targetX===null?Infinity:Math.abs(t.targetX-t.g.position.x),station:t.station,...extra}}))
 const onLine=(e:Event)=>{const d=(e as CustomEvent).detail||{},t=active(d.lineId);if(!t)return;const stations=chicagoRailStations(t.line.id),index=d.stopIndex;if(!Number.isInteger(index)||index<0||index>=stations.length){emitState(t,{stationSelectionRejected:true});return}cancelBoarding(t.line.id);t.manual=true;t.disabled=false;t.doors=false;setTrainDoorPose(t.g,false);t.station=typeof d.stop==='string'?d.stop.slice(0,100):'Synthetic station '+(index+1);t.targetX=stations[index].trainX;t.speed=0;t.throttle=0;t.brake=1;emitState(t)}
 const onControl=(e:Event)=>{const d=(e as CustomEvent).detail||{},t=active(d.lineId);if(!t||t.disabled)return;t.manual=true;t.throttle=Math.max(0,Math.min(1,Number(d.throttle)||0));t.brake=Math.max(0,Math.min(1,Number(d.brake)||0));if(t.doors)t.throttle=0;emitState(t)}
 const boardingTimers=new Map<string, ReturnType<typeof setTimeout>>()
 function cancelBoarding(lineId:string){
  const timer=boardingTimers.get(lineId)
  if(timer!==undefined)clearTimeout(timer)
  boardingTimers.delete(lineId)
 }
 const onDoors=(event:Event)=>{
  const detail=(event as CustomEvent).detail||{}
  const train=active(detail.lineId)
  if(!train||typeof detail.open!=='boolean')return
  const atStation=train.targetX!==null&&Math.abs(train.targetX-train.g.position.x)<=3.5
  if(detail.open&&(train.disabled||!atStation||train.speed>.05)){
   emitState(train)
   return
  }
  if(train.doors===detail.open)return
  cancelBoarding(train.line.id)
  train.manual=true
  train.doors=detail.open
  if(train.doors){train.throttle=0;train.brake=1;train.speed=0}
  else train.brake=Math.max(train.brake,.25)
  setTrainDoorPose(train.g,train.doors)
  animateCrowd(train.line.id,train.g.position.x,train.doors)
  if(train.doors)boardingTimers.set(train.line.id,setTimeout(()=>{
   boardingTimers.delete(train.line.id)
   if(train.doors&&!train.disabled)boardVisible(train)
  },700))
  emitState(train)
 }
 const onAnnouncement=(e:Event)=>{const d=(e as CustomEvent).detail||{};if(typeof d.text!=='string')return;window.dispatchEvent(new CustomEvent('tryamm:transit-announcement-live',{detail:d}));try{if('speechSynthesis'in window){speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(d.text);u.rate=.96;u.pitch=.95;speechSynthesis.speak(u)}}catch{}}
 const onBossStop=()=>{const t=active('red');if(!t)return;t.manual=true;t.disabled=true;t.throttle=0;t.brake=1;t.speed=0;t.targetX=t.g.position.x;emitState(t)}
 const onEvac=()=>{const t=active('red');if(!t||!t.disabled||t.speed>.05)return;cancelBoarding(t.line.id);t.doors=true;setTrainDoorPose(t.g,true);evacuateVisible(t);animateCrowd('red',t.g.position.x,false);emitState(t,{evacuating:true});window.dispatchEvent(new CustomEvent('tryamm:transit-evacuation-active',{detail:{lineId:'red',passengers:(crowds.get('red')||[]).length}}))}
 const onReroute=()=>{const b=active('blue');if(!b)return;b.manual=true;b.disabled=false;b.brake=0;b.throttle=.65;const stops=chicagoRailStations('blue');const next=stops.find(s=>s.trainX>b.g.position.x+3.5)??stops[stops.length-1];b.targetX=next.trainX;emitState(b,{rerouted:true})}
 const onRestore=()=>{trains.forEach(t=>{cancelBoarding(t.line.id);t.disabled=false;t.manual=false;t.doors=false;t.throttle=0;t.brake=0;t.station=undefined;t.targetX=null;setTrainDoorPose(t.g,false)});window.dispatchEvent(new CustomEvent('tryamm:transit-network-live',{detail:{lines:selected.length}}))}
 window.addEventListener('tryamm:transit-line-active',onLine);window.addEventListener('tryamm:transit-operator-control',onControl);window.addEventListener('tryamm:l-train-doors',onDoors);window.addEventListener('tryamm:transit-announcement',onAnnouncement);window.addEventListener('tryamm:transit-emergency-stop',onBossStop);window.addEventListener('tryamm:transit-evacuation',onEvac);window.addEventListener('tryamm:transit-reroute',onReroute);window.addEventListener('tryamm:transit-network-restored',onRestore)
 const clock=new THREE.Clock();let raf=0,last=clock.getElapsedTime(),stateTimer=0;const tick=()=>{const now=clock.getElapsedTime(),dt=Math.min(.05,now-last);last=now;stateTimer+=dt;trains.forEach(t=>{const brakeLights=t.g.userData.brakeLights as THREE.PointLight[]|undefined;if(brakeLights)brakeLights.forEach(l=>l.intensity=t.brake>0?.9:.15);if(!t.disabled){if(t.manual){if(!t.doors){const accel=t.throttle*5.4-t.brake*8.5;t.speed=Math.max(0,Math.min(11,t.speed+accel*dt));const next=advanceChicagoRailPosition(t.g.position.x,t.speed,dt,t.line.length,t.targetX);t.g.position.x=next.x;t.speed=next.speed;if(next.stopped){t.brake=1;t.throttle=0}}}else{const min=-t.line.length/2+3,max=t.line.length/2-21,span=max-min,phase=(now*8+t.phase)%(2*span);t.g.position.x=min+(phase<=span?phase:2*span-phase);t.speed=8}}});if(stateTimer>=.12){stateTimer=0;trains.filter(t=>t.manual||t.disabled).forEach(t=>emitState(t))}crowds.forEach(ps=>ps.forEach(p=>{if(Number.isFinite(p.userData?.targetX)){const dx=p.userData.targetX-p.position.x;p.position.x+=Math.sign(dx)*Math.min(Math.abs(dx),dt*2.2)}}));raf=requestAnimationFrame(tick)};tick()
 window.dispatchEvent(new CustomEvent('tryamm:streetverse-rail-network-ready',{detail:{lines:selected.map(l=>({id:l.id,name:l.name,mode:l.mode})),subway:selected.filter(l=>l.mode==='subway').map(l=>l.id),elevated:selected.filter(l=>l.mode==='elevated').map(l=>l.id),surface:selected.filter(l=>l.mode==='surface').map(l=>l.id),missionControlled:true,visiblePlatformCrowds:true,visibleOnboardRiders:true,bossControlled:true,manualThrottleBrake:true,stationAnnouncements:true,signals:true,trainLights:true,physicalStationInterlock:true}}))
 return {group:root,lines:selected.length,subwayLines:selected.filter(l=>l.mode==='subway').length,visiblePassengers:Array.from(crowds.values()).reduce((n,p)=>n+p.length,0),dispose:()=>{cancelAnimationFrame(raf);boardingTimers.forEach(clearTimeout);boardingTimers.clear();window.removeEventListener('tryamm:transit-line-active',onLine);window.removeEventListener('tryamm:transit-operator-control',onControl);window.removeEventListener('tryamm:l-train-doors',onDoors);window.removeEventListener('tryamm:transit-announcement',onAnnouncement);window.removeEventListener('tryamm:transit-emergency-stop',onBossStop);window.removeEventListener('tryamm:transit-evacuation',onEvac);window.removeEventListener('tryamm:transit-reroute',onReroute);window.removeEventListener('tryamm:transit-network-restored',onRestore);scene.remove(root);root.traverse(o=>{const m=o as THREE.Mesh;m.geometry?.dispose?.();const material=m.material as THREE.Material|THREE.Material[]|undefined;for(const item of Array.isArray(material)?material:material?[material]:[]){const mapped=item as THREE.MeshBasicMaterial;mapped.map?.dispose();item.dispose()}})}}
}
