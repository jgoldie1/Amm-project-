// Candidate centerline navigation only, not a verified pedestrian/vehicle routing system.
export function reviewStreetGraph(graph){
 if(!Array.isArray(graph?.nodes)||!Array.isArray(graph?.edges)||graph.nodes.length>30000||graph.edges.length>30000)throw Error('Invalid graph')
 const points=new Map(),adj=new Map()
 for(const n of graph.nodes){if(typeof n.id!=='string'||points.has(n.id)||!Array.isArray(n.position)||n.position.length!==2||!n.position.every(Number.isFinite))throw Error('Invalid node');points.set(n.id,n.position);adj.set(n.id,[])}
 for(const e of graph.edges){if(!adj.has(e.from)||!adj.has(e.to)||e.from===e.to||!Number.isFinite(e.lengthMeters)||e.lengthMeters<=0)throw Error('Invalid edge');const a=points.get(e.from),b=points.get(e.to);if(Math.abs(Math.hypot(a[0]-b[0],a[1]-b[1])-e.lengthMeters)>.3)throw Error('Edge length mismatch');adj.get(e.from).push(e.to);adj.get(e.to).push(e.from)}
 const visited=new Set(),components=[]
 for(const id of points.keys()){if(visited.has(id))continue;const queue=[id];visited.add(id);for(let i=0;i<queue.length;i++)for(const next of adj.get(queue[i]))if(!visited.has(next)){visited.add(next);queue.push(next)}components.push(queue.length)}
 components.sort((a,b)=>b-a)
 return {nodes:points.size,edges:graph.edges.length,components:components.length,largestComponentNodes:components[0]??0,connectedFraction:points.size?(components[0]??0)/points.size:0,topologyVerified:false,pedestrianSafetyVerified:false,publishAuthority:false}
}
