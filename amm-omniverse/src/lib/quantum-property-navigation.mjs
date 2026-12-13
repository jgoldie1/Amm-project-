// Ground-floor planning for synthetic open-front property models only.
// Coordinates are local metres. Not a physics engine or building-code assessment.
const STEP=.5,RADIUS=.35;
export function compilePropertyNavigation(project){
 if(project?.source!=='TRYAMM_SYNTHETIC'||!Array.isArray(project.parts)||project.parts.length>2000)throw new Error('Invalid property');
 const buildings=['west','east'].map(id=>{
 const slab=project.parts.find(p=>p.id===id+'-floor-0');
 if(!slab||![slab.x,slab.z,slab.w,slab.d].every(Number.isFinite)||slab.w!==22||slab.d!==16||Math.abs(slab.x)>30||Math.abs(slab.z)>20)throw new Error('Invalid ground floor');
 const obstacles=project.parts.filter(p=>p.id.startsWith(id+'-')&&['wall','furniture'].includes(p.kind)&&p.y-p.h/2<2&&p.y+p.h/2>.4).map(p=>{
 if(![p.x,p.z,p.w,p.d].every(Number.isFinite)||p.w<=0||p.d<=0)throw new Error('Invalid obstacle');
 return Object.freeze({minX:p.x-p.w/2-RADIUS,maxX:p.x+p.w/2+RADIUS,minZ:p.z-p.d/2-RADIUS,maxZ:p.z+p.d/2+RADIUS});
 });
 const front=slab.z+slab.d/2;
 const bounds={minX:slab.x-slab.w/2+RADIUS,maxX:slab.x+slab.w/2-RADIUS,minZ:slab.z-slab.d/2+RADIUS,maxZ:front+1};
 const entry={x:slab.x,z:front+1};
 const rooms=project.parts.filter(p=>p.kind==='room'&&new RegExp('^'+id+'-room-0-[0-2]$').test(p.id)).map(p=>({id:p.id,label:p.label,x:p.x,z:slab.z+3}));
 if(rooms.length!==3||rooms.some(p=>!Number.isFinite(p.x)))throw new Error('Invalid ground floor rooms');
 return Object.freeze({id,bounds:Object.freeze(bounds),entry:Object.freeze(entry),rooms:Object.freeze(rooms.map(Object.freeze)),obstacles:Object.freeze(obstacles)});
 });
 return Object.freeze({schema:'tryamm.property-navigation.v1',buildings:Object.freeze(buildings),floor:0,avatarRadius:RADIUS,step:STEP,physicsVerified:false,gameplayVerified:false});
}
export function canOccupyPropertyPoint(building,p){
 if(!Number.isFinite(p?.x)||!Number.isFinite(p?.z))return false;
 const b=building.bounds;
 return p.x>=b.minX&&p.x<=b.maxX&&p.z>=b.minZ&&p.z<=b.maxZ&&!building.obstacles.some(o=>p.x>=o.minX&&p.x<=o.maxX&&p.z>=o.minZ&&p.z<=o.maxZ);
}
export function routePropertyRoom(navigation,buildingId,roomId){
 const b=navigation.buildings.find(x=>x.id===buildingId),goal=b?.rooms.find(x=>x.id===roomId);
 if(!goal)throw new Error('Unknown room');
 const key=(x,z)=>x+','+z,point=(x,z)=>({x:b.entry.x+x*STEP,z:b.entry.z+z*STEP});
 const gx=(goal.x-b.entry.x)/STEP,gz=(goal.z-b.entry.z)/STEP;
 if(!Number.isInteger(gx)||!Number.isInteger(gz)||!canOccupyPropertyPoint(b,b.entry)||!canOccupyPropertyPoint(b,goal))return null;
 const queue=[[0,0]],parent=new Map([[key(0,0),null]]);
 for(let i=0;i<queue.length&&i<10000;i++){
 const [x,z]=queue[i],k=key(x,z);
 if(x===gx&&z===gz){
 const route=[];let at=k;
 while(at!==null){const [a,c]=at.split(',').map(Number);route.push(point(a,c));at=parent.get(at);}
 return route.reverse();
 }
 for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
 const nx=x+dx,nz=z+dz,nk=key(nx,nz);
 if(parent.has(nk)||!canOccupyPropertyPoint(b,point(nx,nz))||!canOccupyPropertyPoint(b,point(x+dx/2,z+dz/2)))continue;
 parent.set(nk,k);queue.push([nx,nz]);
 }
 }
 return null;
}
