const features=Object.freeze({'holo-world':['display'],'holo-body':['display','body-tracking'],'holo-sense':['haptics'],'portal':['display'],'reality':['display'],'world-streaming':['display'],'living-civilization':['display'],'holo-quest':['display'],'world-creator':['display'],'xr-bridge':['display','xr'],'accessibility':['display'],'world-autopilot':[]});
const supported=new Set(['display','body-tracking','haptics','xr']);
export function planImmersiveSession({requested,available,oneHand=true}={}){
 if(!Array.isArray(requested)||requested.length<1||requested.length>12||new Set(requested).size!==requested.length||!Array.isArray(available)||available.length>4||available.some(x=>!supported.has(x))||typeof oneHand!=='boolean')throw new Error('Invalid immersive request');
 const modules=requested.map(id=>{if(typeof id!=='string'||!Object.hasOwn(features,id))throw new Error('Unknown immersive module');const missing=features[id].filter(x=>!available.includes(x));return {id,missing,compatible:missing.length===0};});
 return {modules,oneHand,mode:available.includes('display')?'SCREEN_PREVIEW':'HEADLESS_PLAN',hardwareVerified:false,runtimeVerified:false,executionApproved:false,publishApproved:false};
}
