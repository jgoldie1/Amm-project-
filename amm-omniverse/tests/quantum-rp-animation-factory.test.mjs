import test from 'node:test';
import assert from 'node:assert/strict';
import {motions} from '../src/runtime/streetverseMotionRegistry.mjs';
import {advancedRpMotions} from '../src/runtime/streetverseAdvancedRpCatalog.mjs';
import {rpMotionCatalog,buildRpAnimation,supportedRpRecipes} from '../src/runtime/quantumRpAnimationFactory.mjs';
test('preserve original 106 motions and add 100 unique roleplay definitions',()=>{
 assert.equal(motions.length,106);assert.equal(advancedRpMotions.length,100);assert.equal(rpMotionCatalog.length,206);
 assert.equal(new Set(rpMotionCatalog.map(m=>m.id)).size,206);assert.equal(new Set(rpMotionCatalog.map(m=>m.name)).size,206);
 assert.deepEqual(rpMotionCatalog.slice(0,106),motions);
});
test('every explicit procedural recipe compiles and passes independent structural regression',()=>{
 for(const name of supportedRpRecipes){const a=buildRpAnimation(name);assert.equal(a.status,'structural-prototype',name);assert.ok(Buffer.isBuffer(a.glb));assert.equal(a.regression.structuralPass,true);assert.equal(a.sha256,a.regression.sha256);assert.equal(a.visualCertified,false);assert.equal(a.productionCertified,false);assert.equal(buildRpAnimation(name).sha256,a.sha256);}
});
test('original verified clips are preserved; unsupported movements and incompatible rigs never become certified',()=>{
 for(const m of motions.filter(m=>m.archiveStatus==='Verified source clip')){const a=buildRpAnimation(m.id);assert.equal(a.status,'preserve-original-source');assert.equal(a.clip,m.clip);}
 assert.equal(buildRpAnimation('MakeBed').status,'requires-original-recipe');
 assert.equal(buildRpAnimation('Wave',{targetJoints:['Hips']}).binding.compatible,false);
 assert.equal(buildRpAnimation('Wave',{targetJoints:['RightArm','RightForeArm']}).binding.compatible,true);
 assert.throws(()=>buildRpAnimation('Wave',{duration:0}),/invalid_duration/);
 assert.throws(()=>buildRpAnimation('not-a-motion'),/unknown_rp_motion/);
});
