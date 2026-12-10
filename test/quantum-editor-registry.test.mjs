import test from 'node:test';
import assert from 'node:assert/strict';
import {editorCatalog,planEditorSession} from '../lib/quantum-editor-registry.mjs';
test('24 unique editor plans never grant execution',()=>{const catalog=editorCatalog();assert.equal(catalog.length,24);assert.equal(new Set(catalog.map(e=>e.id)).size,24);const p=planEditorSession({projectId:'streetverse',editors:catalog.map(e=>e.id)});assert.equal(p.editors.length,24);assert.ok(p.editors.every(e=>e.status==='PLANNED'&&!e.executionApproved));assert.equal(p.executionApproved,false);assert.equal(p.publishApproved,false);for(const editors of [[],['unknown'],['road','road']])assert.throws(()=>planEditorSession({projectId:'demo',editors}));});
