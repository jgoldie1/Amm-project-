import test from 'node:test';
import assert from 'node:assert/strict';
import {simulatePlanetaryResources as simulate} from '../api/quantum/planetary-simulation.js';
const base={world:'moon',hours:24,solarKW:100,backupKW:20,demandKW:85,capacityKWh:500,storedKWh:200,sunFraction:.5,waterLiters:1000,dailyWaterUse:300,recycleFraction:.8};
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,`${a} != ${b}`);
test('conserves energy and accounts for unmet lunar demand',()=>{
 const r=simulate(base);near(r.generationKWh,1680);near(r.deliveredKWh,1860);near(r.unservedKWh,180);near(r.finalStorageKWh,0);
 near(r.generationKWh+base.storedKWh,r.deliveredKWh+r.finalStorageKWh+r.lossesKWh+r.curtailedKWh);
 near(r.remainingWaterLiters,940);assert.equal(r.physicalControl,false);
});
test('surplus charging, curtailment and water shortages',()=>{
 const input={...base,world:'mars',demandKW:10,waterLiters:10};
 const r=simulate(input);near(r.finalStorageKWh,500);near(r.waterShortfallLiters,50);
 near(r.generationKWh+input.storedKWh,r.deliveredKWh+r.finalStorageKWh+r.lossesKWh+r.curtailedKWh);
 assert.equal(r.lifeSupportCertified,false);
});
test('rejects invalid worlds, storage and nonfinite or negative quantities',()=>{
 for(const patch of [{world:'venus'},{storedKWh:501},{solarKW:Infinity},{demandKW:-1},{recycleFraction:1},{sunFraction:2}])assert.throws(()=>simulate({...base,...patch}));
});
test('no energy from nothing',()=>{
 const r=simulate({...base,world:'earth',solarKW:0,backupKW:0,storedKWh:0});near(r.deliveredKWh,0);near(r.unservedKWh,r.demandKWh);
});
