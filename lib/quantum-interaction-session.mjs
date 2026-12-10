// Pure virtual interaction state; caller must authenticate events and verify physical proximity.
const transitions=Object.freeze({STREET:{ENTER:'INTERIOR',BOARD:'VEHICLE'},INTERIOR:{EXIT:'STREET',BOARD_ELEVATOR:'ELEVATOR',BOARD_ESCALATOR:'ESCALATOR'},ELEVATOR:{ALIGHT:'INTERIOR'},ESCALATOR:{ALIGHT:'INTERIOR'},VEHICLE:{ALIGHT:'STREET'}});
export function newInteraction(){return {state:'STREET',revision:0,runtimeVerified:false};}
export function interactionStep(session,event){
 if(!session||!Object.hasOwn(transitions,session.state)||!Number.isSafeInteger(session.revision)||session.revision<0||session.revision>=Number.MAX_SAFE_INTEGER||typeof event!=='string'||!Object.hasOwn(transitions[session.state],event))throw new Error('Invalid interaction transition');
 return {state:transitions[session.state][event],revision:session.revision+1,runtimeVerified:false};
}
