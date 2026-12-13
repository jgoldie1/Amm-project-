import test from 'node:test';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {installStreetVersePropertyExhibit} from '../src/runtime/StreetVersePropertyExhibit.mjs';
const {GLTFLoader}=await import(process.env.TRYAMM_THREE_LOADER?pathToFileURL(process.env.TRYAMM_THREE_LOADER).href:'three/addons/loaders/GLTFLoader.js');
const loadLoader=async()=>new GLTFLoader();
function fixture(){return {children:[],add(root){this.children.push(root);root.parent=this;},remove(root){this.children=this.children.filter(x=>x!==root);root.parent=null;}};}
test('actual loader mounts isolated miniature and releases resources on teardown',async()=>{
 const scene=fixture(),exhibit=installStreetVersePropertyExhibit({scene,position:{x:6,y:.8,z:0},loadLoader});
 const result=await exhibit.ready;assert.equal(result.status,'mounted');assert.ok(result.meshCount>0);assert.equal(result.gameplayVerified,false);
 const root=scene.children[0];assert.equal(root.name,'tryamm-property-exhibit-pilot');assert.deepEqual(root.position.toArray(),[6,.8,0]);assert.equal(root.scale.x,.065);assert.equal(root.userData.publishApproved,false);
 exhibit.dispose();assert.equal(scene.children.length,0);exhibit.dispose();
});
test('dispose during loader startup prevents scene insertion',async()=>{
 const scene=fixture(),exhibit=installStreetVersePropertyExhibit({scene,position:{x:0,y:0,z:0},loadLoader});exhibit.dispose();assert.equal((await exhibit.ready).status,'cancelled');assert.equal(scene.children.length,0);
});
test('failed loader leaves existing scene intact',async()=>{
 const scene=fixture(),exhibit=installStreetVersePropertyExhibit({scene,position:{x:0,y:0,z:0},loadLoader:async()=>{throw Error('fixture');}});assert.equal((await exhibit.ready).status,'failed');assert.equal(scene.children.length,0);
});
