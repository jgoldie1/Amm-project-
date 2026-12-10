import test from 'node:test';
import assert from 'node:assert/strict';
import {castProductionPlan,planCastCharacter} from '../lib/streetverse-cast-production.mjs';
test('existing cast repaired and new cast created without false acceptance',()=>{assert.equal(castProductionPlan().length,5);for(const id of ['bj','lateasia','jacobie'])assert.equal(planCastCharacter(id).assignment,'REPAIR');for(const id of ['nikki','coach'])assert.equal(planCastCharacter(id).assignment,'CREATE');assert.ok(castProductionPlan().every(c=>!c.assetVerified&&!c.playableVerified&&!c.publishApproved));assert.throws(()=>planCastCharacter('unknown'));});
