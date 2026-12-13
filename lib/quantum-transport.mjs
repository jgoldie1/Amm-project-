// Virtual route planning only, not real vehicle control or historical availability evidence.
const modes=Object.freeze(['walk','wheelchair','stairs','ramp','elevator','escalator','moving-walkway','bicycle','scooter','car','taxi','bus','truck','tram','subway','train','monorail','cable-car','ferry','ship','submarine','airplane','helicopter','airship','flying-car','maglev','hyperloop','spacecraft','orbital-shuttle','time-machine','portal']);
const speculative=new Set(['flying-car','hyperloop','time-machine','portal']);
const accessible=new Set(['walk','wheelchair','ramp','elevator','moving-walkway']);
export function planTransport({legs,stepFree=false,fictionAllowed=false}={}){
 if(!Array.isArray(legs)||legs.length<1||legs.length>32||typeof stepFree!=='boolean'||typeof fictionAllowed!=='boolean')throw new RangeError('Invalid journey');
 const route=Array.from(legs,(l,i)=>{if(!l||!modes.includes(l.mode)||![l.from,l.to].every(x=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,80}$/.test(x))||l.from===l.to)throw new RangeError('Invalid leg');if(i&&legs[i-1].to!==l.from)throw new Error('Disconnected journey');if(speculative.has(l.mode)&&!fictionAllowed)throw new Error('Speculative mode requires explicit selection');if(stepFree&&!accessible.has(l.mode))throw new Error('Step-free access not established');return {mode:l.mode,from:l.from,to:l.to,speculative:speculative.has(l.mode)};});
 return {legs:route,stepFreeRequested:stepFree,accessibilityVerified:false,runtimeVerified:false,publishApproved:false};
}
