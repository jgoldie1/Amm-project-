// Advisory routing only; no model execution, repository writes or deployment.
const routes=Object.freeze({business:'MiddleVerse',spatial:'HoloVerse',research:'HoloGPT',component:'Kit',automation:'AutoMan',code:'CodeStudio',world:'WorldFactory',game:'GameFactory'});
export function planFactoryJob({id,kind,maxAttempts=2}={}){
 if(typeof id!=='string'||!/^[A-Za-z0-9_-]{1,80}$/.test(id)||!Object.hasOwn(routes,kind)||!Number.isInteger(maxAttempts)||maxAttempts<1||maxAttempts>3)throw new Error('Invalid factory job');
 return Object.freeze({id,kind,worker:routes[kind],maxAttempts,stages:Object.freeze(['PLAN','IMPLEMENT','TEST','SECURITY_REVIEW','HUMAN_REVIEW']),assurance:'SuperVQuantum',executionApproved:false,deployApproved:false});
}
