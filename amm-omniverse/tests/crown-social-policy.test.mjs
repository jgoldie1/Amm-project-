import test from 'node:test';
import assert from 'node:assert/strict';
import {canEnter,validateSocialRound,districts,mapRequirements} from '../src/runtime/crownSocialPolicy.mjs';
test('adult lane requires verified adult flag',()=>{assert.equal(canEnter('poker',false),false);assert.equal(canEnter('poker',true),true)});
test('family games remain available',()=>assert.equal(canEnter('trivia',false),true));
test('unknown games denied',()=>assert.equal(canEnter('unknown',true),false));
test('reject real currency and redemption',()=>{for(const x of [{currency:'USD'},{cashPrize:1},{redeemable:true},{stake:-1}])assert.equal(validateSocialRound({game:'poker',verifiedAdult:true,...x}),false)});
test('fictional round policy',()=>assert.equal(validateSocialRound({game:'poker',verifiedAdult:true,stake:10}),true));
test('map requirements retained',()=>{assert.ok(districts.includes('taylor-street'));assert.ok(mapRequirements.includes('collapse'))});
