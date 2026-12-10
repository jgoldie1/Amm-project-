import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {planGame as browser} from '../public/quantum-universal-game-director.mjs';
import {planGame as server} from '../lib/quantum-universal-game-director.mjs';
test('browser planning modules match canonical source',()=>{for(const f of ['streetverse-world-director.mjs','quantum-universal-game-director.mjs'])assert.equal(readFileSync(new URL('../public/'+f,import.meta.url),'utf8'),readFileSync(new URL('../lib/'+f,import.meta.url),'utf8'));const input={gameId:'demo',genre:'open-world',targets:[{id:'world',kind:'district'}]};assert.deepEqual(browser(input),server(input));assert.equal(browser(input).executionApproved,false);assert.throws(()=>browser({...input,genre:'invalid'}));});

import {previewScene as browserScene} from '../public/quantum-scene-editor.mjs';
import {previewScene as serverScene} from '../lib/quantum-scene-editor.mjs';
test('scene editor browser parity',()=>{for(const f of ['world-synthetic-manufacturing.mjs','quantum-scene-editor.mjs'])assert.equal(readFileSync(new URL('../public/'+f,import.meta.url),'utf8'),readFileSync(new URL('../lib/'+f,import.meta.url),'utf8'));const input={districtId:'demo',edits:[{id:'b-0-0',x:22,z:22}]};assert.deepEqual(browserScene(input),serverScene(input));assert.throws(()=>browserScene({...input,edits:[{id:'b-0-0',x:0,z:20}]}));});
