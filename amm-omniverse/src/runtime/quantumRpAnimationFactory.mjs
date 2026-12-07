import {motions} from './streetverseMotionRegistry.mjs';
import {advancedRpMotions} from './streetverseAdvancedRpCatalog.mjs';
import {recoverAnimation} from './quantumAnimationRecovery.mjs';
import {bindRigTracks} from './quantumRigBinding.mjs';
export const rpMotionCatalog=Object.freeze([...motions,...advancedRpMotions]);
const skeleton=[['Hips',null,[0,1,0]],['Spine',0,[0,.2,0]],['Head',1,[0,.45,0]],['LeftArm',1,[-.22,.32,0]],['LeftForeArm',3,[-.3,0,0]],['RightArm',1,[.22,.32,0]],['RightForeArm',5,[.3,0,0]],['LeftUpLeg',0,[-.12,0,0]],['LeftLeg',7,[0,-.45,0]],['LeftFoot',8,[0,-.45,0]],['RightUpLeg',0,[.12,0,0]],['RightLeg',10,[0,-.45,0]],['RightFoot',11,[0,-.45,0]]];
// Explicit original gesture recipes. Rotations are prototype poses, not captured motion.
const recipes=Object.freeze({
 Idle:{Spine:[2,.035],Head:[1,.06]},
 Wave:{RightArm:[2,1.1],RightForeArm:[2,.8]},
 SeatedWave:{RightArm:[2,1.1],RightForeArm:[2,.8]},
 Nod:{Head:[0,.24]},ShakeHead:{Head:[1,.38]},
 Point:{RightArm:[2,-.8],RightForeArm:[1,.2]},
 TalkGesture:{RightArm:[2,-.45],LeftArm:[2,.35]},
 OpenDoor:{RightArm:[2,-.7],RightForeArm:[1,.45],Spine:[1,.16]},
 CloseDoor:{RightArm:[2,-.55],RightForeArm:[1,-.35],Spine:[1,-.12]},
 TurnDoorHandle:{RightForeArm:[1,.55]},
 SitDown:{LeftUpLeg:[0,-1.05],RightUpLeg:[0,-1.05],LeftLeg:[0,1.3],RightLeg:[0,1.3],Spine:[0,.15]},
 StandUp:{LeftUpLeg:[0,1.05],RightUpLeg:[0,1.05],LeftLeg:[0,-1.3],RightLeg:[0,-1.3],Spine:[0,-.15]},
 Cook:{RightArm:[2,-.5],RightForeArm:[1,.5],LeftArm:[2,.3]},
 StirBowl:{RightForeArm:[1,.65],RightArm:[2,-.32]},
 Eat:{RightArm:[2,-.65],RightForeArm:[2,-1.1]},
 Drink:{RightArm:[2,-.7],RightForeArm:[2,-1.2]},
 EnterDriverSeat:{LeftUpLeg:[0,-.8],RightUpLeg:[0,-1],Spine:[1,.35]},
 ExitDriverSeat:{LeftUpLeg:[0,.8],RightUpLeg:[0,1],Spine:[1,-.35]},
 SitDrive:{LeftArm:[2,.48],RightArm:[2,-.48],LeftForeArm:[1,.5],RightForeArm:[1,-.5],LeftUpLeg:[0,-.9],RightUpLeg:[0,-.9]},
 HighFive:{RightArm:[2,1.35],RightForeArm:[2,.35]},
 ThumbsUp:{RightArm:[2,-.4],RightForeArm:[2,-.8]},
 Applaud:{LeftArm:[2,.6],RightArm:[2,-.6],LeftForeArm:[1,.6],RightForeArm:[1,-.6]},
 SeatedClap:{LeftArm:[2,.6],RightArm:[2,-.6],LeftForeArm:[1,.6],RightForeArm:[1,-.6]},
 RaiseHand:{RightArm:[2,1.55]},
 UseComputer:{LeftArm:[2,.35],RightArm:[2,-.35],LeftForeArm:[1,.4],RightForeArm:[1,-.4]},
 PressElevatorButton:{RightArm:[2,-.45],RightForeArm:[1,.35]},
 ReachShelf:{RightArm:[2,1.0],RightForeArm:[1,.2]},
 CarryParcel:{LeftArm:[2,.5],RightArm:[2,-.5],LeftForeArm:[1,.55],RightForeArm:[1,-.55]},
 Shrug:{LeftArm:[2,.35],RightArm:[2,-.35],Head:[2,.12]},
 BowGreeting:{Spine:[0,.35],Head:[0,.12]}
});
export function buildRpAnimation(id,{duration=1.6,targetJoints=null,aliases={}}={}){
 const motion=rpMotionCatalog.find(m=>m.id===id||m.name===id);
 if(!motion)throw Error('unknown_rp_motion');
 if(motion.archiveStatus==='Verified source clip')return {motion,status:'preserve-original-source',clip:motion.clip,visualCertified:false};
 const recipe=Object.hasOwn(recipes,motion.name)?recipes[motion.name]:null;
 if(!recipe)return {motion,status:'requires-original-recipe',visualCertified:false};
 if(!Number.isFinite(duration)||duration<.4||duration>10)throw Error('invalid_duration');
 const joints=skeleton.map(([name,parent,translation])=>{const def=recipe[name];if(!def)return {name,parent,translation};const [axis,angle]=def;const frames=[0,.25,.5,.75,1].map((t,i)=>{const a=angle*[0,.8,1,.55,0][i],rotation=[0,0,0,Math.cos(a/2)];rotation[axis]=Math.sin(a/2);return {time:t*duration,rotation}});return {name,parent,translation,frames}});
 const result=recoverAnimation({name:motion.name+' procedural RP prototype',joints});
 const tracks=joints.filter(j=>j.frames).map(j=>({joint:j.name,property:'quaternion'}));
 const binding=targetJoints===null?null:bindRigTracks({tracks,joints:targetJoints,aliases});
 return {motion,status:'structural-prototype',glb:result.bytes,sha256:result.artifactDigest,regression:result.verified,binding,visualCertified:false,productionCertified:false};
}
export const supportedRpRecipes=Object.freeze(Object.keys(recipes));
