import test from 'node:test';
import assert from 'node:assert/strict';
import {soulAscensionRoutines,buildSoulAscensionRoutine,soulAscensionStudio,prepareSoulAscensionEpisode} from '../src/runtime/soulAscensionDanceFactory.mjs';
test('500 distinct routine definitions cover every decade from 1950 to 2020',()=>{
 assert.equal(soulAscensionRoutines.length,500);
 assert.equal(new Set(soulAscensionRoutines.map(r=>r.id)).size,500);
 assert.deepEqual([...new Set(soulAscensionRoutines.map(r=>r.decade))],[1950,1960,1970,1980,1990,2000,2010,2020]);
 assert.ok(soulAscensionRoutines.every(r=>!r.visualCertified&&!r.historicalAccuracyVerified));
});
test('every routine compiles through self-healing and independent GLB regression',()=>{
 const hashes=new Set();
 for(const r of soulAscensionRoutines){const a=buildSoulAscensionRoutine(r.id);assert.equal(a.regression.structuralPass,true,r.id);assert.equal(a.regression.channels,13);assert.equal(a.sha256,a.regression.sha256);assert.equal(a.productionCertified,false);hashes.add(a.sha256);}
 assert.equal(hashes.size,500);
});
test('seated and group arrangements retain structural verification and deterministic output',()=>{
 const a=buildSoulAscensionRoutine('SA-DANCE-001',{seatedMode:true,performers:12});
 assert.equal(a.formation.length,12);assert.equal(a.regression.structuralPass,true);assert.equal(a.seatedMode,true);
 assert.equal(a.sha256,buildSoulAscensionRoutine('SA-DANCE-001',{seatedMode:true,performers:12}).sha256);
 assert.throws(()=>buildSoulAscensionRoutine('invalid'));
});
test('Chicago studio episode is not booked or broadcast and requires all release rights',()=>{
 assert.equal(soulAscensionStudio.city,'Chicago');assert.equal(soulAscensionStudio.physicalVenueBooked,false);
 const routineIds=['SA-DANCE-001','SA-DANCE-500'];
 assert.equal(prepareSoulAscensionEpisode({routineIds}).releaseAllowed,false);
 const rights=Object.fromEntries(['music','choreography','recording','likeness','rig','visual'].map(k=>[k,true]));
 const e=prepareSoulAscensionEpisode({routineIds,rights});assert.equal(e.releaseAllowed,true);assert.equal(e.broadcastStarted,false);assert.equal(e.venueBooked,false);
 assert.throws(()=>prepareSoulAscensionEpisode({routineIds:['missing']}));
});
