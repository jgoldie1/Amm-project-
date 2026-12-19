import {canWalk} from './StreetVerseDistrictPlaytest.mjs'
const shops=['Record shop','Bike repair','Bakery','Print studio']
const tasks=['Collect a demo','Check a delivery bike','Pick up bread','Collect posters']
const staff=['Rae','Kai','Sol','Lee','Ari','June','Cam','Noel','Drew','Jo','Kit','Ash','Sky','Bea','Max','Sam']
export function rounds(m,layout){
 const seed=parseInt(m.geometry.sha256.slice(0,4),16)
 const stops=m.buildings.map(({id,position:[x,,z],size:[w]},i)=>{
  const type=(i+seed)%4
  const door={x:x-Math.sign(x)*(w/2+1),z}
  const corner={x:0,z:z-Math.sign(z)*12},turn={x:door.x,z:corner.z}
  if(!canWalk(layout,{x:0,z:0},corner)||!canWalk(layout,corner,turn)||!canWalk(layout,turn,door))throw Error('Unreachable shop')
  return {...door,id,shop:shops[type],task:tasks[type],person:staff[(i+seed)%16],type}
 }).sort((a,b)=>a.z-b.z||a.x-b.x)
 return stops
}
export function advance(stops,n,p){
 const t=stops[n]
 return t&&Math.hypot(t.x-p.x,t.z-p.z)<=2?n+1:n
}
export function step(layout,p,t){
 const nodes=[t,...layout.boxes.flatMap(b=>{
  const x=(b.minX+b.maxX)/2,z=(b.minZ+b.maxZ)/2
  const lane=z-Math.sign(z)*12
  const door=x>0?b.minX-.5:b.maxX+.5
  return [{x:0,z:lane},{x:door,z:lane},{x:door,z}]
 })]
 // Search backwards to find a visible waypoint with a clear route to the door.
 const queue=[t],seen=new Set(queue)
 let goal
 for(const node of queue){
  if(canWalk(layout,p,node)){goal=node;break}
  for(const q of nodes)if(!seen.has(q)&&canWalk(layout,node,q)){seen.add(q);queue.push(q)}
 }
 if(!goal||Math.hypot(goal.x-p.x,goal.z-p.z)<.001)return null
 const k=Math.min(1,2/Math.hypot(goal.x-p.x,goal.z-p.z))
 return {x:p.x+(goal.x-p.x)*k,z:p.z+(goal.z-p.z)*k}
}
export function resume(storage,key,stops){
 try{
  const ids=JSON.parse(storage.getItem(key)??'[]')
  if(Array.isArray(ids)&&ids.length<=stops.length&&ids.every((v,i)=>v===stops[i].id))return ids.length
  storage.removeItem(key)
 }catch{}
 return 0
}
