import test from 'node:test';import assert from 'node:assert/strict';import {compileFootprintCollection} from '../src/runtime/quantumGeoImport.mjs';
const origin={lat:41.87,lng:-87.66},source={name:'synthetic fixture',license:'original test data'},feature={type:'Feature',geometry:{type:'Polygon',coordinates:[[[-87.66,41.87],[-87.6599,41.87],[-87.6599,41.8701],[-87.66,41.87]]]},properties:{}};
const collection={type:'FeatureCollection',features:[feature]};
test('imports fixture with explicit estimated geometry',()=>{const r=compileFootprintCollection({origin,source,collection});assert.equal(r.manifest.accepted,1);assert.equal(r.manifest.estimatedHeights,1);assert.equal(r.manifest.productionCertified,false);assert.equal(new DataView(r.glb.buffer).getUint32(0,true),0x46546c67)});
test('requires provenance',()=>assert.throws(()=>compileFootprintCollection({origin,collection})));
test('reject unsupported geometry',()=>assert.throws(()=>compileFootprintCollection({origin,source,collection:{...collection,features:[{geometry:{type:'Point'}}]}})));
