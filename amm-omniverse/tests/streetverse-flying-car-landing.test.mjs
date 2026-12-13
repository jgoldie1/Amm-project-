import test from 'node:test';
import assert from 'node:assert/strict';
import {createMultiMediumVehicleState,stepMultiMediumVehicle,PROFILES} from '../src/runtime/StreetVerseMultiMediumVehicleDynamics.mjs';
test('landing from altitude does not teleport to ground',()=>{
 let state={...createMultiMediumVehicleState('flyingCar'),y:30,flightMode:'flight',transition:1,airborne:true};
 for(let i=0;i<120;i++){
 const previous=state;state=stepMultiMediumVehicle(state,{land:true},1/60);
 assert.ok(previous.y-state.y<=PROFILES.flyingCar.maxVertical/60+1e-9);
 }
 assert.ok(state.y>0);assert.equal(state.flightMode,'transition-down');
 for(let i=0;i<1200&&state.flightMode!=='ground';i++)state=stepMultiMediumVehicle(state,{land:true},1/60);
 assert.equal(state.y,0);assert.equal(state.flightMode,'ground');assert.equal(state.verticalSpeed,0);assert.equal(state.airborne,false);
});
test('takeoff and ground driving remain available',()=>{
 let state=createMultiMediumVehicleState('flyingCar');
 for(let i=0;i<180;i++)state=stepMultiMediumVehicle(state,{takeoff:true,vertical:1,throttle:.5},1/60);
 assert.equal(state.flightMode,'flight');assert.ok(state.y>0);
 const ground=stepMultiMediumVehicle(createMultiMediumVehicleState('flyingCar'),{throttle:1},1/60);
 assert.equal(ground.y,0);assert.ok(ground.speed>0);
});
