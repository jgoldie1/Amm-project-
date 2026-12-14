// Original accessible practice adapters, not full league rules or reward authority.
const roll=r=>{const x=r();if(!Number.isFinite(x)||x<0||x>=1)throw Error('Invalid random sample');return x}
export function newFieldSport(sport){
 if(sport==='soccer')return {score:0,opponent:0,turn:0,position:0,done:false,last:'kickoff',rewardAuthorized:false}
 if(sport==='baseball')return {score:0,outs:0,strikes:0,balls:0,bases:[false,false,false],turn:0,done:false,last:'ready',rewardAuthorized:false}
 throw Error('Unknown sport')
}
export function fieldSportAct(sport,s,action,random=Math.random){
 if(s.done)return s
 if(sport==='soccer'){
 if(!['pass','dribble','shoot','defend'].includes(action))return s
 const n=roll(random),position=action==='pass'?Math.min(3,s.position+1):action==='dribble'?Math.min(3,s.position+(n<.7?2:0)):action==='shoot'?0:s.position
 const goal=action==='shoot'&&n<.15+.2*s.position,turn=s.turn+1
 return {...s,position,turn,score:s.score+Number(goal),opponent:s.opponent+Number(action!=='defend'&&n>.92),done:turn>=20,last:goal?'goal':action,rewardAuthorized:false}
 }
 if(sport!=='baseball')throw Error('Unknown sport')
 if(!['swing','take'].includes(action))return s
 const n=roll(random),next={...s,bases:[...s.bases],turn:s.turn+1,rewardAuthorized:false}
 let hit=0,walk=false
 if(action==='take'&&n>=.5){next.balls++;walk=next.balls===4;next.last=walk?'walk':'ball'}
 else if(action==='swing'&&n<.55){hit=n<.08?4:n<.22?2:1;next.last=hit===4?'home-run':hit===2?'double':'single'}
 else{next.strikes++;next.last='strike';if(next.strikes===3){next.outs++;next.strikes=0;next.balls=0;next.last='strikeout'}}
 if(walk){if(next.bases[0]){if(next.bases[1]){if(next.bases[2])next.score++;next.bases[2]=true}next.bases[1]=true}next.bases[0]=true}
 if(hit){const bases=[false,false,false];s.bases.forEach((occupied,i)=>{if(occupied){if(i+hit>=3)next.score++;else bases[i+hit]=true}});if(hit===4)next.score++;else bases[hit-1]=true;next.bases=bases}
 if(hit||walk){next.strikes=0;next.balls=0}
 next.done=next.outs>=3||next.turn>=100
 return next
}
