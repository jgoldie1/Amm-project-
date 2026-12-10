import test from 'node:test';
import assert from 'node:assert/strict';
import {deviceGameCatalog,planDeviceGame} from '../lib/quantum-device-game-catalog.mjs';
test('twelve original concepts remain unverified on both devices',()=>{const games=deviceGameCatalog();assert.equal(games.length,12);assert.equal(new Set(games.map(g=>g.id)).size,12);for(const g of games){assert.equal(g.purchaseEnabled,false);for(const device of g.devices){const p=planDeviceGame({gameId:g.id,device,capabilities:['display','input']});assert.equal(p.screenPreviewCompatible,true);assert.equal(p.hardwareVerified,false);assert.equal(p.playableVerified,false);assert.equal(p.publishApproved,false);}}});
test('missing input and unknown devices fail closed',()=>{assert.equal(planDeviceGame({gameId:'streetverse',device:'holocube',capabilities:['display']}).screenPreviewCompatible,false);assert.throws(()=>planDeviceGame({gameId:'streetverse',device:'unknown',capabilities:[]}));});
