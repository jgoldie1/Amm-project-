import test from 'node:test';
import assert from 'node:assert/strict';
import {validateProject} from './render.mjs';
import {prepareImportQueue} from './import-queue.mjs';
import {buildReelPlan} from './planner.mjs';
test('null shot is rejected',()=>assert.throws(()=>validateProject({rightsReviewed:true,fictionalAdultReviewed:true,disclosure:'AI-generated fictional performer',shots:[null]}),/Invalid shot/));
test('null clip and asset rejected',()=>{const p=buildReelPlan({characterName:'Nova',age:25,identityType:'fictional'});assert.throws(()=>prepareImportQueue({...p,clips:[null]}),/Invalid clip/);assert.throws(()=>prepareImportQueue(p,[null]),/Invalid or unreviewed import/);});
