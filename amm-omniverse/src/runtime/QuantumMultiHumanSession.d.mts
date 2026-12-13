export type CastId='bj-stubbs'|'jacobie-stubbs'|'lateasia-monroe'|'ARIA'|'NOVA'|'JARVIS';
export type Topic='business'|'education'|'game'|'film';
export type Session=Readonly<{topic:Topic;speaker:CastId|null;participants:readonly CastId[];sequence:number;phase:'idle'|'selected'|'speaking';externalActionAuthorized:false}>;
export function createSession(topic?:Topic):Session;
export function sessionEvent(state:Session,event:{type:'select';id:CastId}|{type:'begin'|'stop'|'reset'}):Session;
export function sessionParticipants(state:Session,ids:readonly CastId[]):Session;
