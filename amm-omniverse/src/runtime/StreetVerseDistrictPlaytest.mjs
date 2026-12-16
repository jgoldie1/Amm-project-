// Bounded synthetic district playtest. No real city, money or publication authority.
const stations=Object.freeze([{id:'north',x:0,z:-12,label:'North road inspection'},{id:'east',x:12,z:0,label:'East road inspection'},{id:'south',x:0,z:12,label:'South road inspection'}].map(Object.freeze));
const finitePoint=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.z);
export function createDistrictPlaytest(buildings){
 if(!Array.isArray(buildings)||buildings.length!==16)throw Error('Invalid district buildings');
 const seen=new Set();
 const boxes=buildings.map(b=>{
  if(typeof b?.id!=='string'||seen.has(b.id)||!Array.isArray(b.position)||!Array.isArray(b.size)||b.position.length!==3||b.size.length!==3||!b.position.every(Number.isFinite)||!b.size.every(n=>Number.isFinite(n)&&n>0&&n<=120))throw Error('Invalid district building');
  seen.add(b.id);
  const [x,,z]=b.position,[w,,d]=b.size;
  if(Math.abs(x)+w/2>60||Math.abs(z)+d/2>60)throw Error('Building outside district');
  return Object.freeze({id:b.id,minX:x-w/2-.5,maxX:x+w/2+.5,minZ:z-d/2-.5,maxZ:z+d/2+.5});
 });
 const blocked=p=>!finitePoint(p)||Math.abs(p.x)>58||Math.abs(p.z)>58||boxes.some(b=>p.x>=b.minX&&p.x<=b.maxX&&p.z>=b.minZ&&p.z<=b.maxZ);
 if(blocked({x:0,z:0})||stations.some(blocked))throw Error('Blocked district spawn or station');
 return Object.freeze({boxes:Object.freeze(boxes),stations});
}
export function canWalk(layout,from,to){
 if(!finitePoint(from)||!finitePoint(to)||Math.abs(from.x)>58||Math.abs(from.z)>58||Math.abs(to.x)>58||Math.abs(to.z)>58)return false;
 // Exact slab intersection of the entire movement segment with inflated building footprints.
 return !layout.boxes.some(b=>{
  let enter=0,exit=1;
  for(const [a,d,min,max] of [[from.x,to.x-from.x,b.minX,b.maxX],[from.z,to.z-from.z,b.minZ,b.maxZ]]){
   if(d===0){if(a<min||a>max)return false;continue}
   const t1=(min-a)/d,t2=(max-a)/d;enter=Math.max(enter,Math.min(t1,t2));exit=Math.min(exit,Math.max(t1,t2));if(enter>exit)return false;
  }
  return true;
 });
}
export function inspectStation(layout,visited,position){
 if(!Array.isArray(visited)||new Set(visited).size!==visited.length||visited.some(id=>!stations.some(s=>s.id===id))||!finitePoint(position))throw Error('Invalid playtest state');
 const station=layout.stations.find(s=>Math.hypot(s.x-position.x,s.z-position.z)<=2);
 if(!station||visited.includes(station.id))return {visited:[...visited],completed:visited.length===stations.length,inspected:null,rewardAuthorized:false,publishAuthority:false};
 const next=[...visited,station.id];
 return {visited:next,completed:next.length===stations.length,inspected:station.id,rewardAuthorized:false,publishAuthority:false};
}
