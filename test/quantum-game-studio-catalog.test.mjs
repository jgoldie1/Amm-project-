import test from 'node:test';
import assert from 'node:assert/strict';
import {gameStudioCatalog,quoteGameStudio} from '../lib/quantum-game-studio-catalog.mjs';
test('studio catalog preserves proposed prices without granting access',()=>{const tiers=gameStudioCatalog();assert.deepEqual(tiers.map(t=>t.monthlyCents),[4900,14900,29900,99900,249900]);assert.ok(tiers.every(t=>!t.purchaseEnabled));assert.equal(quoteGameStudio('pro').entitlementGranted,false);assert.equal(quoteGameStudio('pro').checkoutApproved,false);tiers[0].monthlyCents=0;assert.equal(quoteGameStudio('creator').monthlyCents,4900);assert.throws(()=>quoteGameStudio('unknown'));});
