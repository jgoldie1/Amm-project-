export const worlds=['Ruined Earth Canyon','Simulspace','World 3 — canon pending','World 4 — canon pending','World 5 — canon pending','World 6 — canon pending','World 7 — canon pending']
export const forms=['vehicle','hybrid','mecha','titan']
export function start(){return {version:1,x:0,z:0,form:'vehicle',energy:100,morale:50,bond:0,scanned:false,recovered:false,done:false}}
export function step(s,a){
 if(s.done)return s
 if(forms.includes(a))return {...s,form:a}
 if(a==='scan')return {...s,scanned:true}
 if(a==='support')return {...s,morale:Math.min(100,s.morale+10),bond:s.bond+1}
 if(a==='recover'&&s.scanned&&s.x>=6)return {...s,recovered:true}
 if(a==='finish'&&s.recovered)return {...s,done:true}
 const d={north:[0,-1],south:[0,1],east:[1,0],west:[-1,0]}[a]
 if(!d||s.energy<1)return s
 const speed=s.form==='vehicle'?2:1
 return {...s,x:Math.max(-10,Math.min(10,s.x+d[0]*speed)),z:Math.max(-10,Math.min(10,s.z+d[1]*speed)),energy:s.energy-1}
}
export function restore(history){if(!Array.isArray(history)||history.length>1000||history.some(a=>typeof a!=='string'))throw Error('Invalid history');return history.reduce(step,start())}
