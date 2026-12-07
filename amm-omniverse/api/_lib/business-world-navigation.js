import {createHash} from 'node:crypto';
import {compileBusinessWorld} from './business-world-builder.js';
const digest=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex');
/** A deterministic room-graph runtime. Does not claim continuous physics or authorization. */
export function createBusinessWorldNavigator(entry,packageId='digital-twin'){
 const plan=compileBusinessWorld(entry,packageId);
 const rooms=new Set(plan.rooms.map(r=>r.id));
 const graph=new Map(plan.rooms.map(r=>[r.id,[]]));
 for(const p of plan.portals){
  if(!rooms.has(p.from)||!rooms.has(p.to)||p.width<1.2)throw Error('invalid_portal');
  graph.get(p.from).push(p.to);
  if(p.bidirectional)graph.get(p.to).push(p.from);
 }
 function validate(state){
  if(!state||state.planDigest!==plan.digest||!rooms.has(state.roomId)||!Number.isSafeInteger(state.steps)||state.steps<0||state.steps>=Number.MAX_SAFE_INTEGER)throw Error('invalid_navigation_state');
 }
 function state(roomId,steps){return {planDigest:plan.digest,roomId,steps};}
 function start(){if(!plan.spawn)throw Error('world_not_enabled');return state(plan.spawn.roomId,0);}
 function move(current,target){
  validate(current);
  if(!graph.get(current.roomId).includes(target))throw Error('not_adjacent');
  return state(target,current.steps+1);
 }
 function destinations(current){validate(current);return graph.get(current.roomId).map(id=>({id,label:plan.rooms.find(r=>r.id===id).label}));}
 function save(current){
  validate(current);
  const record={schema:'tryamm.room-checkpoint.v1',businessId:plan.businessId,planDigest:plan.digest,roomId:current.roomId,steps:current.steps};
  return {...record,integrityDigest:digest(record)};
 }
 function restore(record){
  if(!record||record.schema!=='tryamm.room-checkpoint.v1'||record.businessId!==plan.businessId)throw Error('invalid_checkpoint');
  const {integrityDigest,...body}=record;
  if(digest(body)!==integrityDigest)throw Error('checkpoint_integrity_mismatch');
  const current=state(record.roomId,record.steps);
  if(record.planDigest!==plan.digest)throw Error('checkpoint_revision_mismatch');
  validate(current);return current;
 }
 return Object.freeze({start,move,destinations,save,restore,worldDigest:plan.digest});
}
