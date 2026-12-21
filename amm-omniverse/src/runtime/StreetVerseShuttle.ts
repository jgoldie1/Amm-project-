export const stops=[{name:'Pilsen',x:-24},{name:'East platform',x:24}] as const
export const platformZ=-31
export function shuttleAt(now:number){
 const cycle=(now%32000+32000)%32000
 const from=cycle<16000?0:1,to=1-from,ms=cycle%16000
 const p=Math.max(0,(ms-6000)/10000)
 const x=stops[from].x+(stops[to].x-stops[from].x)*p*p*(3-2*p)
 return {x,station:ms<6000?from:-1,to}
}
export function landing(index:number,safe:(x:number,z:number)=>boolean){
 const stop=stops[index]
 if(!stop)return null
 for(const dz of [0,1,-1,2,-2])for(const dx of [0,1,-1,2,-2,3,-3]){
   const x=stop.x+dx,z=platformZ+dz
   if(safe(x,z))return {x,z}
 }
 return null
}
