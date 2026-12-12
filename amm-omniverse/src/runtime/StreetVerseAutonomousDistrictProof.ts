export type Building = {id:string;x:number;z:number;width:number;depth:number;height:number;kind:'home'|'shop'|'civic'}
export type Resident = {id:string;buildingId:string;x:number;z:number}
export type Mission = {id:string;residentId:string;destinationId:string;objective:'visit'}
export function generateDistrict(seed:number, blocks:number) {
 if(!Number.isSafeInteger(seed)||!Number.isSafeInteger(blocks)||blocks<2||blocks>100) throw new Error('Invalid district budget')
 let state=seed>>>0
 const random=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296}
 const buildings:Building[]=[], residents:Resident[]=[], missions:Mission[]=[]
 const columns=Math.ceil(Math.sqrt(blocks))
 for(let i=0;i<blocks;i++){
  const x=(i%columns)*32+16,z=Math.floor(i/columns)*32+16
  const b:Building={id:'building-'+i,x,z,width:10+Math.floor(random()*8),depth:10+Math.floor(random()*8),height:5+Math.floor(random()*20),kind:i%5===0?'civic':i%3===0?'shop':'home'}
  buildings.push(b)
  residents.push({id:'resident-'+i,buildingId:b.id,x,z:z+12})
  missions.push({id:'mission-'+i,residentId:'resident-'+i,destinationId:'building-'+((i+1)%blocks),objective:'visit'})
 }
 return {seed,blocks,buildings,residents,missions,publication:'preview-only' as const}
}
