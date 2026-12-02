export function bindRigTracks({tracks,joints,aliases={}}={}){
if(!Array.isArray(tracks)||!tracks.length||!Array.isArray(joints)||!joints.length||!joints.every(j=>typeof j==='string'&&j.length))throw Error('Invalid rig binding');
const counts=new Map();for(const j of joints)counts.set(j,(counts.get(j)||0)+1);
const bindings=[],missing=[],used=new Set();
for(const t of tracks){if(typeof t?.joint!=='string'||!t.joint||!['quaternion','position'].includes(t.property))throw Error('Invalid track');const target=Object.hasOwn(aliases,t.joint)?aliases[t.joint]:t.joint;const key=target+'.'+t.property;if(counts.get(target)!==1||used.has(key)){missing.push({joint:t.joint,reason:'missing-ambiguous-or-duplicate'});continue;}used.add(key);bindings.push({...t,target,trackName:key});}
return {bindings,missing,compatible:missing.length===0,visualCertified:false};
}
