import test from 'node:test';import assert from 'node:assert/strict';import {pose,allows,diagnostics} from '../public/holofon/core.mjs';
test('local diagnostics',()=>assert.ok(diagnostics().every(x=>x.pass)));
test('unknown plans fail closed',()=>{for(const p of ['constructor','__proto__','toString','unknown'])assert.equal(allows(p,'call'),false)});
test('motion stays bounded',()=>{for(let t=0;t<10;t+=.01){const p=pose(t,true);assert.ok(Math.abs(p.left)<=.65);assert.equal(p.left,-p.right);assert.ok(p.bob>=0&&p.bob<=5)}});
test('catalog does not grant pro features to plus',()=>assert.equal(allows('plus','studio'),false));
