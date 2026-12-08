// Virtual world routing only. No real vehicle APIs, sensors, actuation or navigation.
const validId=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,64}$/.test(x)
const validCoord=x=>typeof x==='number'&&Number.isFinite(x)&&Math.abs(x)<=1500
export function planVirtualStreetRoute({nodes,edges,start,finish,closedEdgeIds=[]}={}){
 if(!Array.isArray(nodes)||nodes.length<2||nodes.length>2000||!Array.isArray(edges)||edges.length>8000||!Array.isArray(closedEdgeIds)||closedEdgeIds.length>8000)throw Error('Invalid virtual road graph')
 const graph=new Map(),links=new Map(),edgeIds=new Set(),closed=new Set(closedEdgeIds)
 for(const n of nodes){if(!validId(n?.id)||!validCoord(n.x)||!validCoord(n.z)||graph.has(n.id))throw Error('Invalid virtual node');graph.set(n.id,{id:n.id,x:n.x,z:n.z});links.set(n.id,[])}
 if(!graph.has(start)||!graph.has(finish))throw Error('Unknown virtual destination')
 for(const e of edges){
  if(!validId(e?.id)||edgeIds.has(e.id)||!graph.has(e.from)||!graph.has(e.to)||e.from===e.to||typeof e.bidirectional!=='boolean')throw Error('Invalid virtual edge')
  edgeIds.add(e.id);const a=graph.get(e.from),b=graph.get(e.to),length=Math.hypot(a.x-b.x,a.z-b.z)
  if(length<.01)throw Error('Degenerate virtual edge')
  if(closed.has(e.id))continue
  links.get(e.from).push({to:e.to,length,id:e.id})
  if(e.bidirectional)links.get(e.to).push({to:e.from,length,id:e.id})
 }
 const distance=new Map([[start,0]]),prior=new Map(),visited=new Set()
 while(visited.size<graph.size){
  let next=null,best=Infinity
  for(const [id,d] of distance)if(!visited.has(id)&&(d<best||(d===best&&id<next))){next=id;best=d}
  if(next===null)break
  if(next===finish){const path=[finish],segments=[];while(path[0]!==start){const p=prior.get(path[0]);segments.unshift(p.edge);path.unshift(p.from)}return {available:true,simulationOnly:true,realVehicleControl:false,nodeIds:path,edgeIds:segments,points:path.map(id=>graph.get(id)),distanceMeters:Math.round(best*100)/100,playableCityVerified:false}}
  visited.add(next)
  for(const e of links.get(next)){const d=best+e.length;if(d<(distance.get(e.to)??Infinity)){distance.set(e.to,d);prior.set(e.to,{from:next,edge:e.id})}}
 }
 return {available:false,simulationOnly:true,realVehicleControl:false,reason:'No connected virtual route',playableCityVerified:false}
}
