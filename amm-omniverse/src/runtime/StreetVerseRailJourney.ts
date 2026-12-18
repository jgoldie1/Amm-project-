import {LINES} from '../components/StreetVerseTransitLineMissionSelector'
export const hubs:Record<string,string[]>={
 'CLARK/LAKE':['blue','green','pink','brown','purple','orange'],
 'WASHINGTON/WABASH':['green','orange','pink','brown','purple'],
 ROOSEVELT:['green','red','orange'],HOWARD:['red','yellow','purple'],
 JACKSON:['blue','red'],BELMONT:['red','brown','purple'],
 FULLERTON:['red','brown','purple'],'WASHINGTON/WELLS':['pink','brown','orange','purple']
}
// Same-name stations on unrelated branches (e.g. Western) are deliberately separate.
export const lines=LINES.map(line=>{
 const stops=line.stops.slice()
 if(['brown','purple'].includes(line.id)&&!stops.includes('FULLERTON'))stops.splice(stops.indexOf('BELMONT')+1,0,'FULLERTON')
 if(line.id==='purple'&&!stops.includes('WASHINGTON/WELLS'))stops.splice(stops.indexOf('LOOP'),1,'WASHINGTON/WELLS')
 if(hubs['WASHINGTON/WABASH'].includes(line.id))stops.splice(stops.indexOf('CLARK/LAKE')+1,0,'WASHINGTON/WABASH')
 return {...line,stops}
})
export const lower=(id:string,stop:string)=>id==='blue'?['CLARK/LAKE','MONROE','JACKSON'].includes(stop):id==='red'&&['LAKE','JACKSON','ROOSEVELT'].includes(stop)
export type Phase='street'|'gate'|'platform'|'car'|'moving'|'arrival'|'out'
export type Ride={phase:Phase,line:string,stop:string,destination:string,paid:boolean,stepFree:boolean,rides:number,transfers:number}
export const start:Ride={phase:'street',line:'green',stop:'CLARK/LAKE',destination:'',paid:false,stepFree:true,rides:0,transfers:0}
export function advance(r:Ride,action:string,value=''):Ride{
 const line=lines.find(l=>l.id===r.line)!
 if(action==='enter'&&r.phase==='street')return {...r,phase:'gate',stepFree:value!=='stairs'}
 if(action==='tap'&&r.phase==='gate'&&!r.paid)return {...r,paid:true,phase:'platform'}
 if(action==='walk'&&r.phase==='platform'&&r.paid){
   if(r.stop==='LAKE'&&r.line==='red')return {...r,stop:'WASHINGTON/WABASH',line:'green',transfers:r.transfers+1}
   if(r.stop==='WASHINGTON/WABASH')return {...r,stop:'LAKE',line:'red',transfers:r.transfers+1}
 }
 if(action==='transfer'&&r.phase==='platform'&&r.paid&&value!==r.line&&hubs[r.stop]?.includes(value)&&lines.some(l=>l.id===value&&l.stops.includes(r.stop)))return {...r,line:value,transfers:r.transfers+1}
 if(action==='board'&&r.phase==='platform'&&r.paid&&line.stops.includes(value)&&value!==r.stop)return {...r,phase:'car',destination:value}
 if(action==='depart'&&r.phase==='car'&&r.paid)return {...r,phase:'moving'}
 if(action==='arrive'&&r.phase==='moving')return {...r,phase:'arrival',stop:r.destination,destination:'',rides:r.rides+1}
 if(action==='alight'&&r.phase==='arrival')return {...r,phase:'platform'}
 if(action==='exit'&&r.phase==='platform')return {...r,phase:'out',paid:false}
 return r
}
