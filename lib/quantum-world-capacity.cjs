'use strict';
// Pure admission selection; reservations must be atomic on the server.
function selectInstance(instances,world){
 if(!Array.isArray(instances)||typeof world!=='string'||!world)throw new TypeError('Invalid request');
 const seen=new Set();
 for(const s of instances){
  if(!s||typeof s.id!=='string'||!s.id||seen.has(s.id)||typeof s.world!=='string'||!Number.isSafeInteger(s.active)||!Number.isSafeInteger(s.capacity)||s.active<0||s.capacity<1||s.active>s.capacity||typeof s.ready!=='boolean')throw new TypeError('Invalid instance');
  seen.add(s.id);
 }
 const eligible=instances.filter(s=>s.world===world&&s.ready&&s.active<s.capacity).sort((a,b)=>a.active/a.capacity-b.active/b.capacity||(a.id<b.id?-1:a.id>b.id?1:0));
 return eligible.length?{status:'candidate',id:eligible[0].id}:{status:'queue'};
}
module.exports={selectInstance};
