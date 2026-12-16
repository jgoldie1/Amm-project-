import {createFamilyWorld} from './StreetVerseFamilyAvatarNetwork.mjs';
export const ROLES=Object.freeze(['broadcaster','musician','athlete']);
const goals={broadcaster:['campus','studio','gym'],musician:['campus','soccer','studio'],athlete:['campus','track','gym']};
export function startReality(worldId='belleville-family',role='athlete'){
 if(!ROLES.includes(role))throw Error('Unknown role');
 const {world}=createFamilyWorld(worldId);
 return {worldId,role,zones:world.zones,position:{x:0,z:-12},completed:[],xp:0};
}
export function moveReality(state,dx,dz){
 if(!Number.isFinite(dx)||!Number.isFinite(dz))throw Error('Invalid movement');
 const length=Math.hypot(dx,dz),scale=length>3?3/length:1;
 return {...state,position:{x:Math.max(-85,Math.min(85,state.position.x+dx*scale)),z:Math.max(-85,Math.min(85,state.position.z+dz*scale))}};
}
export function nextGoal(state){return goals[state.role].find(id=>!state.completed.includes(id))||null}
export function completeRealityGoal(state){
 const id=nextGoal(state);if(!id)return state;
 const zone=state.zones.find(z=>z.id===id);
 if(!zone||Math.abs(state.position.x-zone.x)>zone.w/2||Math.abs(state.position.z-zone.z)>zone.d/2)return state;
 return {...state,completed:[...state.completed,id],xp:state.xp+25};
}
