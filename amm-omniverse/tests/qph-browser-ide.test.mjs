import test from 'node:test';
import assert from 'node:assert/strict';
import {runQPH} from '../src/lib/qph/qph-interpreter.mjs';
import {academyLessons,assessLesson} from '../src/lib/qph/qph-academy-runtime.mjs';
import {createWorkspace,importWorkspace,exportWorkspace,addWorkspaceFile,updateWorkspaceFile,runWorkspaceFile} from '../src/lib/qph/quantumIDE.ts';
test('original symbols and English aliases remain equivalent',()=>{
 assert.deepEqual(runQPH('𐤀 a 20\n𐤁 b a 22\n𐤂 b'),runQPH('LET a 20\nADD b a 22\nPRINT b'));
 assert.deepEqual(runQPH('PRINT 42').output,[42]);
 for(const lesson of academyLessons()){const result=assessLesson(lesson.id,lesson.example);assert.equal(result.passed,true);assert.equal(result.credentialApproved,false)}
});
test('reject unknown instructions and bound execution',()=>{
 for(const source of ['fetch("https://example.com")','EVAL 1','PRINT unknown','LET x 999999999999999\nADD x x 9999999999999999',Array(129).fill('PRINT 1').join('\n'),'x'.repeat(8193)])assert.throws(()=>runQPH(source));
});
test('project export and import round trip preserve independent files',()=>{
 const p=updateWorkspaceFile(addWorkspaceFile(createWorkspace(),'lesson.qph'),'lesson.qph','PRINT 7');
 const restored=importWorkspace(exportWorkspace(p));
 assert.deepEqual(restored,p);
 assert.deepEqual(runWorkspaceFile(restored,'main.qph').output,[42]);
 const r=runWorkspaceFile(restored,'lesson.qph');
 assert.deepEqual(r.output,[7]);
 for(const key of ['cloudExecution','networkAccess','hostFileAccess','productionAccessAuthorized'])assert.equal(r[key],false);
});
test('reject traversal, duplicate names, missing entry, excess files and oversized imports',()=>{
 const p=createWorkspace();
 for(const name of ['../bad.qph','MAIN.qph','evil.js','a/b.qph'])assert.throws(()=>addWorkspaceFile(p,name));
 assert.throws(()=>importWorkspace(JSON.stringify({...p,entry:'missing.qph'})));
 assert.throws(()=>importWorkspace(' '.repeat(65537)));
 assert.throws(()=>updateWorkspaceFile(p,'main.qph','a'.repeat(8193)));
 assert.throws(()=>importWorkspace(JSON.stringify({...p,files:Array.from({length:9},(_,i)=>({name:'file'+i+'.qph',source:''})),entry:'file0.qph'})));
});
