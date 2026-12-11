import {reviewStreetGraph} from './geoclone-route-review.mjs'
// Review-only deterministic simulation; centerlines are not legal traffic lanes or sidewalks.
export function createLivingCity(graph){
 const review=reviewStreetGraph(graph)
 if(!review.nodes||review.nodes>5000)throw Error('City node budget exceeded')
 const points=new Map(graph.nodes.map(n=>[n.id,[...n.position]])),adj=new Map([...points.keys()].map(id=>[id,[]]))
 for(const e of graph.edges){adj.get(e.from).push([e.to,e.lengthMeters]);adj.get(e.to).push([e.from,e.lengthMeters])}
 for(const list of adj.values())list.sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:a[1]-b[1])
 function route(start,end){
  if(!points.has(start)||!points.has(end))throw Error('Unknown route endpoint')
  const dist=new Map([[start,0]]),prev=new Map(),pending=new Set(points.keys())
  while(pending.size){
   let best=null,cost=Infinity
   for(const id of pending){const d=dist.get(id)??Infinity;if(d<cost||(d===cost&&best!==null&&id<best)){best=id;cost=d}}
   if(best===null)break
   pending.delete(best)
   if(best===end){const ids=[end];while(ids[0]!==start)ids.unshift(prev.get(ids[0]));return {ids,distanceMeters:cost}}
   for(const [next,length] of adj.get(best)){if(!pending.has(next))continue;const candidate=cost+length;if(candidate<(dist.get(next)??Infinity)){dist.set(next,candidate);prev.set(next,best)}}
  }
  return null
 }
 const agents=new Map()
 function spawn({id,kind,start,end}){
  if(typeof id!=='string'||!id||id.length>128||agents.has(id)||agents.size>=256||!['pedestrian','vehicle'].includes(kind))throw Error('Invalid agent')
  const trip=route(start,end);if(!trip)throw Error('Unreachable destination')
  const a={id,kind,trip,index:0,offset:0,arrived:trip.ids.length===1}
  agents.set(id,a)
 }
 function snapshot(){return [...agents.values()].map(a=>{
  const p=points.get(a.trip.ids[a.index]),q=points.get(a.trip.ids[a.index+1])??p
  const length=Math.hypot(q[0]-p[0],q[1]-p[1]),t=length?Math.min(1,a.offset/length):0
  return {id:a.id,kind:a.kind,position:[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t],arrived:a.arrived}
 })}
 function tick(seconds){
  if(!Number.isFinite(seconds)||seconds<0||seconds>1)throw Error('Invalid simulation time step')
  for(const a of agents.values()){
   let remaining=seconds*(a.kind==='vehicle'?8:1.4)
   while(!a.arrived&&remaining>0){
    const p=points.get(a.trip.ids[a.index]),q=points.get(a.trip.ids[a.index+1]),length=Math.hypot(q[0]-p[0],q[1]-p[1])
    const step=Math.min(remaining,Math.max(0,length-a.offset));a.offset+=step;remaining-=step
    if(a.offset>=length-1e-9){a.index++;a.offset=0;a.arrived=a.index===a.trip.ids.length-1}
   }
  }
  return snapshot()
 }
 return {route,spawn,tick,snapshot,reviewOnly:true,publishAuthority:false}
}
