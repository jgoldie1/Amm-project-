// Original event routing; no audio assets or playback device access.
const cues=Object.freeze({footstep:'movement.step',doorOpen:'interior.door.open',doorClose:'interior.door.close',stairs:'movement.stairs',elevatorCall:'interior.elevator.call',elevatorMove:'interior.elevator.move',elevatorArrival:'interior.elevator.arrival',escalator:'interior.escalator',vehicle:'vehicle.engine',horn:'vehicle.horn',rain:'weather.rain',thunder:'weather.thunder',crowd:'environment.crowd',water:'environment.water',hvac:'interior.hvac',shop:'commerce.interaction',mission:'game.mission',emergency:'environment.alarm'});
export function routeAudio({event,distance=0,volume=1,muted=false}={}){
 if(!Object.hasOwn(cues,event)||!Number.isFinite(distance)||distance<0||!Number.isFinite(volume)||volume<0||volume>1||typeof muted!=='boolean')throw new RangeError('Invalid audio event');
 return {cue:cues[event],gain:muted?0:volume/(1+distance/10),caption:event,playbackVerified:false};
}
