// Simulation-only presentation contract. No real vehicle interfaces.
export const STREETFLOW_VIEWS = [
 'first-person','third-person','streetflow','birdseye','surround','parking',
 'mirrors','cinematic','passenger','trucking','aircraft','maritime','pedestrian',
 'accessible','holographic','night','weather','mission','emergency','grid'
] as const
export type StreetFlowView = typeof STREETFLOW_VIEWS[number]
export type StreetFlowEntity = {id:string;kind:'vehicle'|'pedestrian'|'obstacle'|'signal';x:number;z:number;vx:number;vz:number}
export type StreetFlowObserver = {x:number;z:number;vx:number;vz:number}
export const STREETFLOW_SIMULATION_ONLY = true as const
export function streetFlowSnapshot(observer:StreetFlowObserver, entities:readonly StreetFlowEntity[], radius=80, horizon=2){
 if(![observer.x,observer.z,observer.vx,observer.vz,radius,horizon].every(Number.isFinite)||radius<=0||horizon<0) return []
 const range=Math.min(radius,500), seconds=Math.min(horizon,5)
 return entities.filter(e=>[e.x,e.z,e.vx,e.vz].every(Number.isFinite)).map(e=>{
  const x=e.x-observer.x,z=e.z-observer.z
  const vx=e.vx-observer.vx,vz=e.vz-observer.vz
  const speed2=vx*vx+vz*vz
  const t=speed2>0?Math.max(0,Math.min(seconds,-(x*vx+z*vz)/speed2)):0
  const distance=Math.hypot(x,z)
  const closestDistance=Math.hypot(x+vx*t,z+vz*t)
  return {...e,distance,closestDistance,closestTime:t,proximityWarning:e.kind!=='signal'&&closestDistance<3}
 }).filter(e=>e.distance<=range).sort((a,b)=>a.distance-b.distance)
}
