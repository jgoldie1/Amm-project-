// Pure evaluation aggregation; no model calls, transcript capture or repair authority.
export function consensus(votes) {
 if(!Array.isArray(votes)||votes.length!==3) throw new RangeError('Three votes required');
 const ids=new Set();
 for(const v of votes){
  if(!v||typeof v.judgeId!=='string'||!v.judgeId.trim()||ids.has(v.judgeId)||!['pass','fail','undecided'].includes(v.verdict)) throw new TypeError('Invalid judge vote');
  ids.add(v.judgeId);
 }
 const verdict=votes.every(v=>v.verdict==='pass'&&v.evidenceVerified===true)?'pass':votes.every(v=>v.verdict==='fail'&&v.evidenceVerified===true)?'fail':'undecided';
 return {verdict,reviewRequired:verdict!=='pass',repairAuthorized:false};
}
export function evaluateOrder(expected,actual){
 if(!expected||!actual||typeof expected.sku!=='string'||typeof actual.sku!=='string'||!Number.isSafeInteger(expected.quantity)||!Number.isSafeInteger(actual.quantity)||expected.quantity<1||actual.quantity<1)return 'undecided';
 return expected.sku===actual.sku&&expected.quantity===actual.quantity?'pass':'fail';
}
