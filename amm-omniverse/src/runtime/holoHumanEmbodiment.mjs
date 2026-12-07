const moods=Object.freeze(['neutral','cheerful','focused','playful','serious','impatient','frustrated','tired','reflective']);
const motions=Object.freeze(['idle','walk','turn','sit','stand','wave','point','nod','explain','listen','shrug','step-back']);
export function regulateMood({mood='neutral',intensity=0,context='business'}={}){
 if(!moods.includes(mood)||!Number.isFinite(intensity)||intensity<0||intensity>1||!['business','education','entertainment'].includes(context))throw Error('invalid_mood');
 const negative=['impatient','frustrated','tired'].includes(mood);
 const cap=negative?(context==='entertainment'?.45:.2):.8;
 return {mood,intensity:Math.min(intensity,cap),simulated:true,insultsAllowed:false,retaliationAllowed:false,permissionsChanged:false,style:negative?'calm direct phrasing; no blame or hostility':'context appropriate expression'};
}
export function planEmbodiment({motion='idle',surface='desktop',rigVerified=false,collisionVerified=false,reducedMotion=false}={}){
 if(!motions.includes(motion)||!['desktop','mobile','virtual-world','ar-preview','vr-preview','broadcast'].includes(surface))throw Error('invalid_motion');
 const locomotion=['walk','turn','sit','stand','step-back'].includes(motion);
 const ready=rigVerified===true&&(!locomotion||collisionVerified===true);
 return {motion:reducedMotion?'idle':motion,surface,readyForAnimationReview:ready,requiresCollision:locomotion,renderVerified:false,physicalProjectionVerified:false,physicalActionAuthorized:false};
}
export function hostPresentation({style='benny-original',glitch=false,reducedMotion=false}={}){
 if(!['benny-original','aria','nova'].includes(style))throw Error('invalid_host');
 return {style,glitchEnabled:glitch===true&&!reducedMotion,flashingAllowed:false,originalIdentityRequired:true,worldSpaceRequested:true,renderVerified:false};
}
export {moods,motions};
