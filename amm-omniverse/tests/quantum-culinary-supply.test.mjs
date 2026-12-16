import test from 'node:test';
import assert from 'node:assert/strict';
import {planReorder,landedCost,listingGate,traceLot} from '../src/quantumCulinarySupply.mjs';
test('reorder accounts for reservations and incoming stock',()=>{assert.equal(planReorder({onHand:10,reserved:4,incoming:3,target:20}).reorder,11);assert.throws(()=>planReorder({onHand:1,reserved:2,incoming:0,target:5}));});
test('landed cost uses integer cents',()=>{assert.equal(landedCost({goods:1000,freight:200,packaging:100,duties:0,units:3}).unitCostCents,434);assert.throws(()=>landedCost({goods:1,freight:0,packaging:0,duties:0,units:0}));});
test('listing fails closed for recall or missing evidence',()=>{const p={supplierVerified:true,labelReviewed:true,allergensReviewed:true,lotTraceable:true,rightsVerified:true,recalled:false};assert.equal(listingGate(p),true);assert.equal(listingGate({...p,recalled:true}),false);assert.equal(listingGate({}),false);});
test('lot isolation',()=>assert.deepEqual(traceLot('a',[{lot:'a',stage:'warehouse',reference:'1'},{lot:'b',stage:'delivery',reference:'2'}]),[{stage:'warehouse',reference:'1'}]));
