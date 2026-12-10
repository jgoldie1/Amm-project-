'use strict';
const {interact}=require('./quantum-household.cjs');
function key(world,timeline,home){
  for(const v of [world,timeline,home]) if(typeof v!=='string'||!v||v.length>128) throw new TypeError('Invalid scope');
  return JSON.stringify([world,timeline,home]);
}
function update(snapshot, scope, expectedVersion, action, authorized){
  if(authorized!==true) throw new Error('Access denied');
  const id=key(scope.world,scope.timeline,scope.home);
  if(!snapshot||snapshot.id!==id||!Number.isSafeInteger(snapshot.version)||snapshot.version<0||snapshot.version>=Number.MAX_SAFE_INTEGER||snapshot.version!==expectedVersion) throw new Error('Snapshot conflict');
  return {id,version:snapshot.version+1,state:interact(snapshot.state,action,true)};
}
module.exports={key,update};
