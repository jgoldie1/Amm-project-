// Shared procedural arena coordinates, in virtual metres. No external assets.
export function arenaLayout(sport){
 if(!['football','basketball'].includes(sport))throw Error('Unknown sport')
 const basketball=sport==='basketball',length=basketball?28:110,width=basketball?15:49
 const players=Array.from({length:basketball?10:22},(_,i)=>{
 const count=basketball?5:11,team=i<count?0:1,j=i%count
 return {id:'player-'+i,team,x:(team?1:-1)*(length*.12+(j%3)*length*.08),z:(j/(count-1)-.5)*width*.7}
 })
 return {sport,length,width,players,ball:{x:0,y:basketball?1.2:.25,z:0},camera:{x:0,y:length*.65,z:width*.95},goals:[-length*.45,length*.45],physicalProjection:false}
}
export function arenaFrame(sport,phase=0,reducedMotion=true){
 if(!Number.isFinite(phase))throw Error('Invalid phase')
 const layout=arenaLayout(sport),t=Math.max(0,Math.min(1,phase)),motion=reducedMotion?0:Math.sin(t*Math.PI)
 return {...layout,players:layout.players.map((p,i)=>({...p,x:p.x+(p.team? -1:1)*motion*(i%3+1)*.5})),ball:{...layout.ball,y:layout.ball.y+motion*2}}
}
