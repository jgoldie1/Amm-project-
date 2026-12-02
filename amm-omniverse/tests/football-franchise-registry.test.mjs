import test from 'node:test'
import assert from 'node:assert/strict'
import {footballFranchises,defaultFootballFranchise,divisionTeams} from '../src/runtime/footballFranchiseRegistry.mjs'
test('32 unique franchises in eight four-team divisions',()=>{assert.equal(footballFranchises.length,32);assert.equal(new Set(footballFranchises.map(t=>t.id)).size,32);for(const c of ['AFC','NFC'])for(const d of ['North','South','East','West'])assert.equal(divisionTeams(c,d).length,4)})
test('Chicago default and no unlicensed release claims',()=>{assert.equal(footballFranchises.find(t=>t.id===defaultFootballFranchise).city,'Chicago');assert.ok(footballFranchises.every(t=>!t.officialBrandLicensed&&!t.productionReady))})
