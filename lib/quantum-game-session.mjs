// Virtual game action policy only; not physics, combat simulation or multiplayer authority.
const modes=Object.freeze({exploration:['move','interact','travel'],fighting:['move','guard','strike'],shooter:['move','aim','fire','reload'],sports:['move','pass','score'],racing:['steer','accelerate','brake'],music:['play-note','perform'],dance:['step','perform'],romance:['talk','invite','decline'],adventure:['move','interact','quest']});
export function gameSession(mode,{youth=false}={}){
 if(!Object.hasOwn(modes,mode)||typeof youth!=='boolean'||(youth&&['shooter','fighting','romance'].includes(mode)))throw new Error('Mode unavailable');
 return {mode,youth,revision:0,runtimeVerified:false};
}
export function gameAction(session,action){
 if(!session||!Number.isSafeInteger(session.revision)||session.revision<0||session.revision>=Number.MAX_SAFE_INTEGER)throw new Error('Invalid revision');
 const base=gameSession(session.mode,{youth:session.youth});
 if(!modes[base.mode].includes(action))throw new Error('Action unavailable');
 return {...base,revision:session.revision+1,lastAction:action};
}
