import {buildBusinessWorldGltf} from './business-world-builder.js';
/** Bounded planar locomotion for the existing single-level native room geometry.
 * Prototype, not a certified physics/navmesh or accessibility implementation.
 */
export function createBusinessWorldMovement(plan,{radius=0.24}={}){
 if(!Number.isFinite(radius)||radius<0.15||radius>0.4)throw Error('invalid_player_radius');
 const g=buildBusinessWorldGltf(plan);
 if(!plan.rooms.length)throw Error('world_not_enabled');
 const minX=plan.rooms[0].x-4,maxX=plan.rooms.at(-1).x+4;
 const solids=g.nodes.filter(n=>!n.name.endsWith(' floor')&&n.translation[1]-n.scale[1]/2<1.75&&n.translation[1]+n.scale[1]/2>0.1).map(n=>({x:n.translation[0],z:n.translation[2],w:n.scale[0]/2,d:n.scale[2]/2}));
 function allowed(x,z){
  if(!Number.isFinite(x)||!Number.isFinite(z)||x<minX+radius||x>maxX-radius||z<-4+radius||z>4-radius)return false;
  return !solids.some(b=>Math.abs(x-b.x)<b.w+radius&&Math.abs(z-b.z)<b.d+radius);
 }
 function locate(x){return plan.rooms[Math.max(0,Math.min(plan.rooms.length-1,Math.floor((x+4)/8)))].id;}
 function state(x,z){return {worldDigest:plan.digest,x,z,roomId:locate(x)};}
 function start(){for(const z of [0,1.5,-1.5,2,-2])if(allowed(plan.rooms[0].x,z))return state(plan.rooms[0].x,z);throw Error('no_safe_spawn');}
 function move(current,dx,dz){
  if(!current||current.worldDigest!==plan.digest||!allowed(current.x,current.z)||current.roomId!==locate(current.x))throw Error('invalid_position');
  if(!Number.isFinite(dx)||!Number.isFinite(dz)||Math.hypot(dx,dz)>1)throw Error('invalid_move');
  let {x,z}=current;const steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/0.04));
  for(let i=0;i<steps;i++){
   const nx=x+dx/steps,nz=z+dz/steps;
   if(allowed(nx,nz)){x=nx;z=nz;}
   else if(allowed(nx,z))x=nx;
   else if(allowed(x,nz))z=nz;
   else break;
  }
  return state(x,z);
 }
 return Object.freeze({start,move,allowed});
}
