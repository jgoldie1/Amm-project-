import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {planGame as browser} from '../public/quantum-universal-game-director.mjs';
import {planGame as server} from '../lib/quantum-universal-game-director.mjs';
test('browser planning modules match canonical source',()=>{for(const f of ['streetverse-world-director.mjs','quantum-universal-game-director.mjs'])assert.equal(readFileSync(new URL('../public/'+f,import.meta.url),'utf8'),readFileSync(new URL('../lib/'+f,import.meta.url),'utf8'));const input={gameId:'demo',genre:'open-world',targets:[{id:'world',kind:'district'}]};assert.deepEqual(browser(input),server(input));assert.equal(browser(input).executionApproved,false);assert.throws(()=>browser({...input,genre:'invalid'}));});
