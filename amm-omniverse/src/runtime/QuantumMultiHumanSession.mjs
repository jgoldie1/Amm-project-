// Local rehearsal controller. No generated speech, biometric consent, external tools or autonomous decisions.
const allowed=Object.freeze(['bj-stubbs','jacobie-stubbs','lateasia-monroe','ARIA','NOVA','JARVIS'])
const topics=Object.freeze(['business','education','game','film'])
export function createSession(topic='business'){
 if(!topics.includes(topic))throw Error('Invalid session topic')
 return Object.freeze({topic,speaker:null,participants:Object.freeze(['bj-stubbs','ARIA','NOVA','JARVIS']),sequence:0,phase:'idle',externalActionAuthorized:false})
}
export function sessionEvent(state,event){
 if(!state||!event||!['select','begin','stop','reset'].includes(event.type))throw Error('Invalid session event')
 if(event.type==='reset')return createSession(state.topic)
 if(event.type==='stop')return Object.freeze({...state,phase:'idle',speaker:null})
 if(event.type==='select'){
  if(!allowed.includes(event.id)||!state.participants.includes(event.id)||state.phase==='speaking')return state
  return Object.freeze({...state,speaker:event.id,phase:'selected'})
 }
 if(state.phase!=='selected'||!state.speaker||!state.participants.includes(state.speaker))return state
 return Object.freeze({...state,phase:'speaking',sequence:state.sequence+1})
}
export function sessionParticipants(state,ids){
 if(!Array.isArray(ids)||ids.length<1||ids.length>4||new Set(ids).size!==ids.length||ids.some(id=>!allowed.includes(id)))throw Error('Invalid session roster')
 if(state.phase==='speaking')return state
 return Object.freeze({...state,participants:Object.freeze([...ids]),speaker:null,phase:'idle'})
}
