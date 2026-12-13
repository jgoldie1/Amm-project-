// Local, explicit-user-controlled conversation presentation; not full-duplex audio.
export function conversationPose({listening=false,speaking=false,reducedMotion=false,timeMs=0}={}){
 if(![listening,speaking,reducedMotion].every(v=>typeof v==='boolean')||!Number.isFinite(timeMs)||timeMs<0)throw Error('Invalid conversation state');
 const phase=listening?'listening':speaking?'speaking':'idle';
 const t=timeMs/1000;
 return {phase,speaking:phase==='speaking',headNod:phase==='listening'&&!reducedMotion?Math.max(0,Math.sin(t*2.2))*.045:0,allowGreeting:phase==='idle'&&!reducedMotion,micAutoStart:false,fullDuplexVerified:false};
}
