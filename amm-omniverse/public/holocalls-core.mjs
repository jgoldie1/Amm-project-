export const modes=Object.freeze(['video','ar-preview','vr-preview','mr-preview']);
export const surfaces=Object.freeze(['holofon','wrist','desktop','virtual-office','classroom','studio','city']);
export function initialCall(){return {mode:'video',surface:'holofon',mic:false,camera:false,overlay:true,captions:false,recording:false,phase:'preview',transportConnected:false,remoteParticipantVerified:false,revision:0};}
export function callAction(state,action,value){
 const next={...state};
 if(action==='mode'&&modes.includes(value))next.mode=value;
 else if(action==='surface'&&surfaces.includes(value))next.surface=value;
 else if(['mic','camera','overlay','captions'].includes(action)&&typeof value==='boolean')next[action]=value;
 else if(action==='prepare'&&state.phase==='preview')next.phase='prepared';
 else if(action==='end'){next.phase='ended';next.mic=false;next.camera=false;next.recording=false;}
 else if(action==='reset')return {...initialCall(),revision:state.revision+1};
 else throw Error('unsupported_call_action');
 return {...next,revision:state.revision+1,recording:false,transportConnected:false,remoteParticipantVerified:false};
}
export async function inspectCapabilities({mediaDevices,xr,secure=false}={}){
 const out={secure:secure===true,localMediaAvailable:secure===true&&typeof mediaDevices?.getUserMedia==='function',arSupported:false,vrSupported:false,mrVerified:false};
 if(secure===true&&typeof xr?.isSessionSupported==='function')for(const [key,mode] of [['arSupported','immersive-ar'],['vrSupported','immersive-vr']]){try{out[key]=await xr.isSessionSupported(mode)===true}catch{}}
 return out;
}
export function evidence(state){return {schema:1,previewOnly:true,configuration:{...state},liveCallVerified:false,physicalProjectionVerified:false,recordingAuthorized:false};}
