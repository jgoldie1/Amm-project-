export type PreferredHand='both'|'left'|'right'
export type NavigationStep='forward'|'backward'|'left'|'right'|'turn-left'|'turn-right'|'stop'
export function permitsXRHand(preference:PreferredHand,source:unknown){
 if(!['both','left','right'].includes(preference))return false
 return preference==='both'?source==='left'||source==='right'||source==='none':source===preference
}
// One tap produces one small movement, never a repeating motor command.
export function oneHandNavigationStep(action:NavigationStep,yaw:number){
 if(!Number.isFinite(yaw)||!['forward','backward','left','right','turn-left','turn-right','stop'].includes(action))throw Error('Invalid navigation')
 const distance=.5
 if(action==='turn-left'||action==='turn-right')return {x:0,z:0,yawDelta:(action==='turn-left'?1:-1)*Math.PI/12}
 if(action==='stop')return {x:0,z:0,yawDelta:0}
 const forward=action==='forward'?1:action==='backward'?-1:0
 const side=action==='right'?1:action==='left'?-1:0
 return {x:distance*(-forward*Math.sin(yaw)+side*Math.cos(yaw)),z:distance*(-forward*Math.cos(yaw)-side*Math.sin(yaw)),yawDelta:0}
}
