import test from 'node:test'
import assert from 'node:assert/strict'
import ts from 'typescript'
import fs from 'node:fs'
const source=fs.readFileSync(new URL('../src/production/proverbs31Production.ts',import.meta.url),'utf8')
const foundation=fs.readFileSync(new URL('../src/foundation/productionBibleFoundation.ts',import.meta.url),'utf8')
const compile=s=>ts.transpileModule(s,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText
const url=s=>'data:text/javascript;base64,'+Buffer.from(s).toString('base64')
const m=await import(url(compile(source).replace('../foundation/productionBibleFoundation',url(compile(foundation)))))
test('runtime and stages',()=>{assert.equal(m.proverbsProduction.acts.reduce((n,a)=>n+a.seconds,0),1800);assert.equal(m.proverbsProduction.stages.length,8)})
test('all choices complete without mutation',()=>{let s={choices:[]};const initial=s;for(const c of ['A','B','C','D','A','B'])s=m.choose(s,c);assert.equal(initial.choices.length,0);assert.equal(m.storyProgress(s).elapsedSeconds,1800);assert.equal(m.storyProgress(s).complete,true);assert.throws(()=>m.choose(s,'A'));assert.throws(()=>m.choose(initial,'X'))})
test('release fails closed',()=>{assert.equal(m.releaseReady({}),false);const e=Object.fromEntries(m.releaseRequirements.map(k=>[k,true]));assert.equal(m.releaseReady(e),true);delete e.voiceConsent;assert.equal(m.releaseReady(e),false)})
