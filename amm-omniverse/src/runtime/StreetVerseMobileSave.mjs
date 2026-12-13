// Local fallback-city checkpoint recovery. No currency, account or reward authority.
const limit=(value,fallback,min,max)=>typeof value==='number'&&Number.isFinite(value)?Math.max(min,Math.min(max,value)):fallback
export function normalizeMobileSave(raw,missionIds){
 const value=raw&&typeof raw==='object'&&!Array.isArray(raw)?raw:{}
 const car=value.car&&typeof value.car==='object'?value.car:{}
 const visited=Array.isArray(value.visited)?[...new Set(value.visited.filter(id=>typeof id==='string'&&missionIds.includes(id)))]:[]
 return {x:limit(value.x,50,4,96),y:limit(value.y,68,8,92),car:{x:limit(car.x,54,4,96),y:limit(car.y,68,8,92)},heading:typeof value.heading==='number'&&Number.isFinite(value.heading)?((value.heading%360)+360)%360:0,visited,vehicle:false}
}
export function readMobileSave(storage,key,missionIds){
 try{return normalizeMobileSave(JSON.parse(storage.getItem(key)||'null'),missionIds)}catch{return normalizeMobileSave(null,missionIds)}
}
export function writeMobileSave(storage,key,value){
 try{storage.setItem(key,JSON.stringify(value));return true}catch{return false}
}
