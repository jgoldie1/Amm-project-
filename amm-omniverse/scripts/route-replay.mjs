import {canWalk,createDistrictPlaytest} from '../src/runtime/StreetVerseDistrictPlaytest.mjs'
import {rounds,step,advance,resume} from '../src/runtime/DistrictRounds.mjs'
import {planPreview} from './global-builder-preview.mjs'
import {validate,regression} from './quantum-miner.mjs'
import {readFile,writeFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'

// Minimum number of clear straight segments using the original waypoints in order.
export function simplify(layout,path){
 const n=path.length
 if(n<2||n>121)throw Error('Invalid path length')
 const cost=Array(n).fill(Infinity),prev=[]
 cost[0]=0
 for(let j=1;j<n;j++){
  if(!canWalk(layout,path[j-1],path[j]))throw Error('Blocked source path')
  for(let i=0;i<j;i++)if(cost[i]+1<cost[j]&&canWalk(layout,path[i],path[j])){
   cost[j]=cost[i]+1
   prev[j]=i
  }
 }
 const out=[]
 for(let i=n-1;i!==undefined;i=prev[i])out.unshift(path[i])
 return out
}
export function routes(rows){
 validate(rows)
 return rows.map(row=>{
  const m=planPreview(row.id)
  m.geometry={sha256:row.sha256}
  const layout=createDistrictPlaytest(m.buildings),stops=rounds(m,layout)
  let p={x:0,z:0}
  const legs=stops.map((stop,i)=>{
   const ids=stops.slice(0,i).map(s=>s.id)
   if(resume({getItem:()=>JSON.stringify(ids)},row.id,stops)!==i)throw Error('Checkpoint mismatch')
   const path=[p]
   while(advance(stops,i,p)===i){
    if(path.length>120)throw Error('Route too long')
    p=step(layout,p,stop)
    if(!p)throw Error('Unreachable stop')
    path.push(p)
   }
   const points=simplify(layout,path)
   if(advance(stops,i,points.at(-1))!==i+1||points.slice(1).some((q,j)=>!canWalk(layout,points[j],q)))throw Error('Replay failed')
   return {shop:stop.shop,task:stop.task,person:stop.person,steps:path.length-1,points:points.map(q=>[q.x,q.z])}
  })
  return {id:row.id,name:m.cityName,sha256:row.sha256,boxes:layout.boxes.map(b=>[b.minX,b.minZ,b.maxX-b.minX,b.maxZ-b.minZ]),legs}
 })
}
export async function render(rows){
 const template=await readFile(new URL('./route-replay.html',import.meta.url),'utf8')
 return template.replace('/*ROUTES*/',()=>JSON.stringify(routes(rows)).replaceAll('<','\\u003c'))
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href)
 await writeFile(process.argv[2]||'StreetVerse-Replay.html',await render(await regression()))
