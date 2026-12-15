// Advisory relay ranking only: no network probing, routing changes or encryption claims.
export function rankTowerRelays(relays){
 if(!Array.isArray(relays)||relays.length>100)throw Error('Invalid relay list');
 const seen=new Set();
 for(const r of relays){
  if(!r||typeof r.id!=='string'||!/^[a-z0-9-]{1,64}$/.test(r.id)||seen.has(r.id)||!Number.isFinite(r.latencyMs)||r.latencyMs<0||r.latencyMs>60000||!Number.isFinite(r.lossPct)||r.lossPct<0||r.lossPct>100||!Number.isFinite(r.loadPct)||r.loadPct<0||r.loadPct>100)throw Error('Invalid relay telemetry');
  seen.add(r.id);
 }
 const candidates=relays.filter(r=>r.available===true&&r.approved===true&&r.transportSecurityReviewed===true&&r.loadPct<95&&r.lossPct<10).map(r=>({id:r.id,score:r.latencyMs+20*r.lossPct+2*r.loadPct})).sort((a,b)=>a.score-b.score||a.id.localeCompare(b.id));
 return Object.freeze({preferred:candidates[0]?.id??null,fallback:candidates[1]?.id??null,telemetryVerified:false,networkChangeAuthorized:false,encryptedTransportVerified:false});
}
