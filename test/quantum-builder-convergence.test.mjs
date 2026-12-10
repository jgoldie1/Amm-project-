import test from 'node:test';
import assert from 'node:assert/strict';
import {builderLineage,previewWestSide} from '../lib/quantum-builder-convergence.mjs';
test('builder lineage is unique and Chicago remains preview only',()=>{const b=builderLineage();assert.equal(b.length,11);assert.equal(new Set(b.map(x=>x.id)).size,11);assert.ok(b.every(x=>/^[a-f0-9]{40}$/.test(x.commit)&&!x.runtimeVerified));const p=previewWestSide({blocks:2});assert.equal(p.manufacturing.scene.buildings.length,4);assert.equal(p.expansionApproved,false);assert.equal(p.historicalAdaptersConnected,false);assert.equal(p.publishApproved,false);});
