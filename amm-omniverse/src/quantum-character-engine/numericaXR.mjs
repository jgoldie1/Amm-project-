// Original TRYAMM fictional civilization simulation, independent of XR hardware.
export const KINGDOMS=Object.freeze(['industry','innovation','agriculture','education','healing','commerce','justice','faith','entertainment','energy','transportation','space'])
export const MODES=Object.freeze(['screen','ar','vr','mr','holoverse'])
export function chooseNuMericaMode(request,capabilities={}){
 const c=capabilities||{}
 const supported=request==='screen'||request==='holoverse'||(request==='ar'&&c.immersiveAR===true)||(request==='vr'&&c.immersiveVR===true)||(request==='mr'&&c.immersiveAR===true&&c.mixedRealityVerified===true)
 return {mode:supported?request:'screen',fallback:!supported,requiresUserGesture: supported&&['ar','vr','mr'].includes(request),oneHandControls:true,seatedMode:true,teleportEnabled:true,physicalHologram:false,cameraRecordingAuthorized:false,roomDataExportAuthorized:false}
}
export function createCivilization(){
 return {turn:0,treasury:100,employment:45,services:40,trust:50}
}
const ACTIONS=Object.freeze({factory:[20,12,2,3],hospital:[25,3,16,5],school:[15,4,12,4],smallBusiness:[10,8,3,3],reserve:[0,0,0,0]})
export function advanceCivilization(state,action){
 if(!state||!['turn','treasury','employment','services','trust'].every(k=>Number.isSafeInteger(state[k])&&state[k]>=0)||state.turn>=10000||['treasury','employment','services','trust'].some(k=>state[k]>100))throw new Error('Invalid civilization state')
 if(!Object.hasOwn(ACTIONS,action))throw new Error('Unknown civic action')
 const [cost,jobs,services,trust]=ACTIONS[action]
 if(state.treasury<cost) return {ok:false,reason:'insufficient-virtual-budget',state:{...state}}
 return {ok:true,state:{turn:state.turn+1,treasury:Math.min(100,state.treasury-cost+(action==='reserve'?5:0)),employment:Math.min(100,state.employment+jobs),services:Math.min(100,state.services+services),trust:Math.min(100,state.trust+trust)}}
}
