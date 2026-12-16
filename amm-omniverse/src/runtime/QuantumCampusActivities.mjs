// Local fictional practice challenges, independent of real student identity.
const ACTIVITIES=Object.freeze({track:{title:'Sprint rhythm',steps:['Ready','Drive','Finish']},soccer:{title:'Soccer passing',steps:['Look','Pass','Receive']},gym:{title:'Athletic technique',steps:['Warm up','Practice','Cool down']},studio:{title:'Original production',steps:['Plan','Record','Review']},campus:{title:'School orientation',steps:['Explore','Learn','Reflect']}});
export function startCampusActivity(state){
 const zone=state.zones.find(z=>Object.hasOwn(ACTIVITIES,z.id)&&Math.abs(state.position.x-z.x)<=Math.min(3,z.w/2)&&Math.abs(state.position.z-z.z)<=Math.min(3,z.d/2));
 if(!zone)return null;
 return {worldId:state.worldId,zoneId:zone.id,title:ACTIVITIES[zone.id].title,index:0,finished:false};
}
export function campusActivityStep(activity){return activity&&!activity.finished?ACTIVITIES[activity.zoneId]?.steps[activity.index]??null:null}
export function advanceCampusActivity(state,activity,choice){
 if(!activity||activity.finished||state.worldId!==activity.worldId||!Number.isInteger(activity.index)||activity.index<0||activity.index>=3||startCampusActivity(state)?.zoneId!==activity.zoneId||choice!==campusActivityStep(activity))return {state,activity,accepted:false};
 const index=activity.index+1,finished=index===3,key=activity.worldId+':'+activity.zoneId,done=state.finishedActivities||[];
 return {state:finished&&!done.includes(key)?{...state,finishedActivities:[...done,key],xp:state.xp+10}:state,activity:{...activity,index,finished},accepted:true};
}
