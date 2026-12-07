import {moods,motions,regulateMood,hostPresentation} from './holohuman-embodiment-core.mjs';
export const people=Object.freeze(['aria','nova','benny']);
export const rooms=Object.freeze(['office','campus','studio','city']);
export const modes=Object.freeze(['desktop','ar-preview','vr-preview']);
export function initialScene(){return {person:'aria',room:'office',mode:'desktop',mood:'neutral',motion:'idle',x:0,z:0,heading:0,seat:false,glitch:false,reducedMotion:false,revision:0};}
export function sceneAction(s,action,value){
 const n={...s};
 if(action==='person'&&people.includes(value))n.person=value;
 else if(action==='room'&&rooms.includes(value)){n.room=value;n.x=0;n.z=0;n.seat=false;n.motion='idle';}
 else if(action==='mode'&&modes.includes(value))n.mode=value;
 else if(action==='mood'&&moods.includes(value))n.mood=regulateMood({mood:value,intensity:1,context:n.person==='benny'?'entertainment':n.person==='nova'?'education':'business'}).mood;
 else if(action==='motion'&&motions.includes(value)){n.motion=value;if(value==='sit')n.seat=true;if(value==='stand')n.seat=false;}
 else if(action==='move'&&['left','right','forward','back'].includes(value)){if(n.seat)n.seat=false;n.x=Math.max(-3,Math.min(3,n.x+(value==='left'?-.5:value==='right'?.5:0)));n.z=Math.max(-2,Math.min(2,n.z+(value==='forward'?-.5:value==='back'?.5:0)));n.motion='walk';}
 else if(action==='turn'&&[-45,45].includes(value)){n.heading=(n.heading+value+360)%360;n.motion='turn';}
 else if(action==='glitch'&&typeof value==='boolean')n.glitch=hostPresentation({glitch:value,reducedMotion:n.reducedMotion}).glitchEnabled;
 else if(action==='reducedMotion'&&typeof value==='boolean'){n.reducedMotion=value;if(value)n.glitch=false;}
 else if(action==='reset')return {...initialScene(),reducedMotion:s.reducedMotion,revision:s.revision+1};
 else throw Error('unsupported_scene_action');
 return {...n,revision:s.revision+1};
}
export async function probeXR(xr){const result={ar:false,vr:false,sessionStarted:false};if(!xr||typeof xr.isSessionSupported!=='function')return result;for(const [key,mode] of [['ar','immersive-ar'],['vr','immersive-vr']]){try{result[key]=await xr.isSessionSupported(mode)===true}catch{result[key]=false}}return result;}
export function sceneReport(s){return {schema:1,scene:{...s},mood:regulateMood({mood:s.mood,intensity:1,context:s.person==='benny'?'entertainment':s.person==='nova'?'education':'business'}),renderer:'original-svg-spatial-preview',realisticRigVerified:false,immersiveSessionVerified:false,physicalProjectionVerified:false};}
