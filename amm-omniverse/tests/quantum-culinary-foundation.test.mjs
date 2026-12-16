import test from 'node:test';
import assert from 'node:assert/strict';
import {scaleBlend,groceryPlan,lesson,publicationGate,engines} from '../src/quantumCulinaryFoundation.mjs';
test('scaling and invalid servings',()=>{assert.equal(scaleBlend(8)['garlic powder'],4);assert.throws(()=>scaleBlend(0));assert.throws(()=>scaleBlend(Infinity));});
test('budget and unknown prices',()=>{assert.equal(groceryPlan([{name:'rice',cents:300}],[],200).withinBudget,false);assert.equal(groceryPlan([{name:'rice'}],[],200).withinBudget,null);assert.equal(groceryPlan([{name:'rice',cents:300}],['rice'],0).knownTotal,0);});
test('home and game parity',()=>{assert.equal(lesson('home').recipeId,lesson('game').recipeId);assert.equal(lesson('game').simulated,true);assert.equal(lesson('home').realPayments,false);assert.throws(()=>lesson('invalid'));});
test('publication rights and review',()=>{assert.equal(publicationGate({rights:'licensed',reviewed:true,allergensReviewed:true}),true);assert.equal(publicationGate({rights:'unknown',reviewed:true,allergensReviewed:true}),false);assert.equal(publicationGate({rights:'original',reviewed:true}),false);});
test('engine registry',()=>assert.equal(new Set(engines).size,15));
