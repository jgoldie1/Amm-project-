import {planTransport} from './quantum-transport.mjs';
// Synthetic facility compatibility only; no real dispatch, charging or navigation.
const facilities=Object.freeze({airport:['walk','wheelchair','elevator','moving-walkway','airplane','helicopter'],station:['walk','wheelchair','elevator','train','subway','tram','maglev'],garage:['walk','wheelchair','elevator','car','taxi','truck'],port:['walk','wheelchair','ferry','ship','submarine'],spaceport:['walk','wheelchair','elevator','spacecraft','orbital-shuttle'],charging:['car','taxi','truck'],repair:['car','taxi','truck'],terminal:['walk','wheelchair','ramp','bus','taxi'],portal:['walk','wheelchair','portal','time-machine']});
export function connectFacilities({nodes,journey}={}){
 if(!Array.isArray(nodes)||nodes.length<2||nodes.length>64)throw new RangeError('Invalid facilities');
 const map=new Map();
 for(const n of nodes){if(!n||typeof n.id!=='string'||!/^[A-Za-z0-9_-]{1,80}$/.test(n.id)||!Object.hasOwn(facilities,n.type)||map.has(n.id))throw new Error('Invalid facility');map.set(n.id,n.type);}
 const route=planTransport(journey);
 for(const l of route.legs)for(const id of [l.from,l.to])if(!map.has(id)||!facilities[map.get(id)].includes(l.mode))throw new Error('Unsupported facility connection');
 return {route,facilityCount:map.size,runtimeVerified:false,publishApproved:false};
}
