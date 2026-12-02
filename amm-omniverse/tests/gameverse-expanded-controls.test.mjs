import {test} from 'node:test'
import assert from 'node:assert/strict'
import {expandedControllerProfiles,routeExpandedGameVerseInput as route} from '../src/runtime/gameVerseControllerProfiles.mjs'
const pad=(...held)=>({connected:true,mapping:'standard',index:0,axes:[.8,0,0,0],buttons:Array.from({length:17},(_,i)=>({pressed:held.includes(i),value:held.includes(i)?1:0}))})
test('all eleven games have eight mapped buttons',()=>{assert.equal(Object.keys(expandedControllerProfiles).length,11);for(const profile of Object.values(expandedControllerProfiles))assert.equal(Object.keys(profile).length,8)})
test('basketball shooting and shoulder controls are edge triggered',()=>{const ready=route('Court Kings',pad());const shot=route('Court Kings',pad(2,5),ready.state);assert.deepEqual(shot.actions,['shoot','sprint']);assert.deepEqual(route('Court Kings',pad(2,5),shot.state).actions,[])})
test('game switch does not activate held buttons',()=>{const ready=route('Court Kings',pad());assert.deepEqual(route('Gridiron X',pad(2),ready.state).actions,[])})
test('remap routes physical input to selected action',()=>{const ready=route('Court Kings',pad());assert.deepEqual(route('Court Kings',pad(0),ready.state,{remap:{A:'X'}}).actions,['shoot'])})
test('pause isolates analog movement and permits resume',()=>{const ready=route('Court Kings',pad(),null,{menuOpen:true});const next=route('Court Kings',pad(9),ready.state,{menuOpen:true});assert.equal(next.analog.moveX,0);assert.deepEqual(next.actions,['resume'])})
test('disconnect clears state',()=>{assert.equal(route('Court Kings',null).state,null)})
