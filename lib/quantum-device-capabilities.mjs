// Advisory capability negotiation only; not device authentication or hardware control.
const types=Object.freeze({volcano:['compute','render','session'],printer2d:['print','status'],holocube:['display','render'],holotv:['display','media'],holofon:['display','call'],holovisor:['display','xr'],printer3d:['manufacture','status']});
export function negotiateDevice({deviceId,type,advertised,requested}={}){
 if(typeof deviceId!=='string'||!/^[A-Za-z0-9_-]{1,80}$/.test(deviceId)||!Object.hasOwn(types,type))throw new Error('Invalid device');
 for(const a of [advertised,requested])if(!Array.isArray(a)||a.length>16||new Set(a).size!==a.length||!Array.from(a).every(x=>typeof x==='string'&&types[type].includes(x)))throw new Error('Invalid capabilities');
 const available=requested.filter(x=>advertised.includes(x)),missing=requested.filter(x=>!advertised.includes(x));
 return {deviceId,type,available,missing,compatible:missing.length===0,identityVerified:false,hardwareVerified:false,executionApproved:false};
}
