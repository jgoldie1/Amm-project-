export const mascots=Object.freeze({lion:{label:'Lion',bonus:5},falcon:{label:'Falcon',bonus:7},rhino:{label:'Rhino',bonus:4}})
export const stages=['locker-room','pregame','match','halftime','second-half','interview','press-conference','brand-negotiation','career-review']
export function newSeason(mode='traditional',mascot='lion'){
 if(!['traditional','holographic'].includes(mode)||!Object.hasOwn(mascots,mascot))throw Error('Invalid team')
 return {version:1,mode,mascot,stage:0,score:0,opponent:0,yards:0,plays:0,energy:100,shifted:false,choices:[],points:0,done:false}
}
export function act(s,action){
 if(s.done)return s
 const stage=stages[s.stage],match=stage==='match'||stage==='second-half'
 if(match){
 if(action==='transform'&&s.mode==='holographic'&&s.energy>=25&&!s.shifted)return {...s,shifted:true,energy:s.energy-25}
 if(!['run','pass','defend'].includes(action))return s
 const yards=s.yards+(action==='run'?8:action==='pass'?15:0)+(s.shifted&&action!=='defend'?mascots[s.mascot].bonus:0)
 const touchdown=yards>=40,plays=s.plays+1,end=plays===6
 return {...s,yards:touchdown?0:yards,score:s.score+(touchdown?7:0),opponent:s.opponent+(action!=='defend'&&plays%3===0?3:0),plays:end?0:plays,stage:s.stage+(end?1:0),shifted:false}
 }
 const allowed={ 'locker-room':['team-talk','warmup'],pregame:['meet-fans','focus'],halftime:['coach-talk','watch-show'],interview:['credit-team','discuss-training'],'press-conference':['respect-opponent','discuss-season'],'brand-negotiation':['accept-fictional','decline'],'career-review':['finish']}
 if(!allowed[stage]?.includes(action))return s
 return {...s,choices:[...s.choices,action],points:s.points+(action==='accept-fictional'?100:0),stage:Math.min(s.stage+1,stages.length-1),done:stage==='career-review'}
}
