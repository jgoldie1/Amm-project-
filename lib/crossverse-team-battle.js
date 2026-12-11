'use strict';
// First-party match state machine. Caller must authenticate host and trusted score verifier.
// No provider connection, wagering, gift conversion or payout authority.
const MODES=Object.freeze([1,2,3,4,5,8]);
function createTeamBattle({id,hostId,teamSize=2,durationMs=180000,now=Date.now}={}){
 const valid=x=>typeof x==='string'&&x.length>0&&x.length<=128;
 if(!valid(id)||!valid(hostId)||!MODES.includes(teamSize)||!Number.isSafeInteger(durationMs)||durationMs<10000||durationMs>1800000)throw Error('Invalid battle configuration');
 const teams={blue:new Set(),red:new Set()},scores={blue:0,red:0},events=new Set();
 let state='lobby',endsAt=null;
 const host=actor=>{if(actor!==hostId)throw Error('Host required');};
 function snapshot(){return {id,state,teamSize,endsAt,teams:{blue:[...teams.blue],red:[...teams.red]},scores:{...scores},winner:state==='finished'?(scores.blue===scores.red?'tie':scores.blue>scores.red?'blue':'red'):null,payoutAuthority:false};}
 function expire(){if(state==='active'&&now()>=endsAt)state='finished';}
 function assign(actor,team,accountId){
  host(actor);
  if(state!=='lobby'||!['blue','red'].includes(team)||!valid(accountId)||teams.blue.has(accountId)||teams.red.has(accountId)||teams[team].size>=teamSize)throw Error('Invalid roster assignment');
  teams[team].add(accountId);return snapshot();
 }
 function start(actor){
  host(actor);
  if(state!=='lobby'||teams.blue.size!==teamSize||teams.red.size!==teamSize)throw Error('Full balanced teams required');
  endsAt=now()+durationMs;state='active';return snapshot();
 }
 function recordVerifiedObjective(event){
  expire();
  // Never expose this method directly to browser requests. An authenticated
  // authoritative gameplay service must independently verify each event.
  if(state!=='active'||!event||event.kind!=='gameplay-objective'||!valid(event.id)||!valid(event.accountId)||!Number.isSafeInteger(event.points)||event.points<1||event.points>100||events.has(event.id)||events.size>=10000)throw Error('Invalid or duplicate objective');
  const team=teams.blue.has(event.accountId)?'blue':teams.red.has(event.accountId)?'red':null;
  if(!team)throw Error('Participant required');
  events.add(event.id);scores[team]+=event.points;return snapshot();
 }
 function status(){expire();return snapshot();}
 function cancel(actor){host(actor);expire();if(!['lobby','active'].includes(state))throw Error('Battle already closed');state='cancelled';return snapshot();}
 return {assign,start,recordVerifiedObjective,status,cancel};
}
module.exports={createTeamBattle,MODES};
