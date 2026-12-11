import {test} from 'node:test';
import assert from 'node:assert/strict';
import ts from 'typescript';
import fs from 'node:fs';
const src=fs.readFileSync(new URL('../src/lib/holoresearch/policy.ts',import.meta.url),'utf8');
const js=ts.transpileModule(src,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText;
const p=await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'));
const incident={id:'pilot',stage:'researched',attempts:0,maxAttempts:1,evidence:[]};
test('attempt accounting stops exhausted dispatch',()=>{const i=p.beginRepairAttempt(incident);assert.equal(i.attempts,1);assert.throws(()=>p.beginRepairAttempt(i));assert.equal(incident.attempts,0)});
test('reject invalid research budget',()=>{for(const n of [0,-1,Infinity,NaN,1.5])assert.throws(()=>p.validateBudget({maxRequests:n,maxTokens:100,maxMilliseconds:1000}));p.validateBudget({maxRequests:1,maxTokens:100,maxMilliseconds:1000})});
test('release requires all checks',()=>{assert.equal(p.releaseChecksComplete({unit:true}),false);assert.equal(p.releaseChecksComplete(Object.fromEntries(p.requiredReleaseChecks.map(k=>[k,true]))),true)});
test('reject skipped stages and missing approval',()=>{assert.throws(()=>p.advance(incident,'verified','evidence'));assert.throws(()=>p.advance({...incident,stage:'reviewed'},'authorized','evidence'));assert.equal(p.advance({...incident,stage:'reviewed'},'authorized','evidence',true).stage,'authorized')});
test('last reserved attempt may advance',()=>{assert.equal(p.advance(p.beginRepairAttempt(incident),'proposed','patch').stage,'proposed')});

const meterSrc=fs.readFileSync(new URL('../src/lib/holoresearch/meter.ts',import.meta.url),'utf8');
const policyUrl='data:text/javascript;base64,'+Buffer.from(js).toString('base64');
const meterJs=ts.transpileModule(meterSrc,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText.replace(/from ['"]\.\/policy['"]/g,'from '+JSON.stringify(policyUrl));
const {createResearchMeter}=await import('data:text/javascript;base64,'+Buffer.from(meterJs).toString('base64'));
test('meter enforces request and token reservations',()=>{const m=createResearchMeter({maxRequests:2,maxTokens:10,maxMilliseconds:1000});try{m.reserve(6);assert.throws(()=>m.reserve(5));m.reserve(4);assert.throws(()=>m.reserve(1));assert.equal(m.snapshot().reservedTokens,10)}finally{m.close()}});
test('meter deadline and cancellation stop new work',()=>{let now=0;const m=createResearchMeter({maxRequests:2,maxTokens:10,maxMilliseconds:1000},()=>now);try{now=1000;assert.throws(()=>m.reserve(1));assert.equal(m.signal.aborted,true)}finally{m.close()}});
test('explicit close cancels work',()=>{const m=createResearchMeter({maxRequests:1,maxTokens:1,maxMilliseconds:1000});m.close();assert.throws(()=>m.reserve(1));assert.equal(m.signal.aborted,true)});

const meterUrl='data:text/javascript;base64,'+Buffer.from(meterJs).toString('base64');
const workerSrc=fs.readFileSync(new URL('../src/lib/holoresearch/worker.ts',import.meta.url),'utf8');
const workerJs=ts.transpileModule(workerSrc,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText.replace(/from ['"]\.\/meter['"]/g,'from '+JSON.stringify(meterUrl));
const {runRepairResearch}=await import('data:text/javascript;base64,'+Buffer.from(workerJs).toString('base64'));
const budget={maxRequests:1,maxTokens:10,maxMilliseconds:1000};
test('worker filters invalid evidence and preserves unverified status',async()=>{const row={sourceUrl:'https://example.org/docs',excerpt:'Evidence',retrievedAt:'2026-01-01T00:00:00Z'};const r=await runRepairResearch('repair',[{id:'fixture',search:async()=>[row,{...row,sourceUrl:'file:///secret'},{...row,retrievedAt:'invalid'}]}],budget,10);assert.deepEqual(r.evidence,[row]);assert.equal(r.status,'unverified-evidence');assert.equal(r.usage.requests,1)});
test('worker stops before dispatch beyond budget',async()=>{let calls=0;const provider={id:'fixture',search:async()=>{calls++;return []}};await assert.rejects(runRepairResearch('repair',[provider,provider],budget,10));assert.equal(calls,1)});

test('unresponsive provider cannot hold caller past deadline',async()=>{let signal;await assert.rejects(runRepairResearch('repair',[{id:'hung',search:(_q,o)=>{signal=o.signal;return new Promise(()=>{})}}],{maxRequests:1,maxTokens:10,maxMilliseconds:25},10),/deadline|cancelled/);assert.equal(signal.aborted,true)});

const memorySrc=fs.readFileSync(new URL('../src/lib/holoresearch/repairMemory.ts',import.meta.url),'utf8');
const memoryJs=ts.transpileModule(memorySrc,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText;
const memory=await import('data:text/javascript;base64,'+Buffer.from(memoryJs).toString('base64'));
test('repair memory rejects malformed receipts before persistence',async()=>{let writes=0;const store={append:async()=>{writes++},findBySignature:async()=>[]};await assert.rejects(memory.recordRepairReceipt(store,{incidentId:'case',revision:'bad',signature:'failure',outcome:'branch-verified',evidence:['test']}));assert.equal(writes,0)});
test('repair memory preserves verification scope and exact signature',async()=>{const rows=[];const store={append:async r=>rows.push(r),findBySignature:async()=>rows};const receipt={incidentId:'case',revision:'a'.repeat(40),signature:'failure',outcome:'branch-verified',evidence:['test']};await memory.recordRepairReceipt(store,receipt);receipt.evidence.push('mutation');const found=await memory.findRepairReferences(store,'failure');assert.equal(found[0].outcome,'branch-verified');assert.deepEqual(found[0].evidence,['test']);assert.deepEqual(await memory.findRepairReferences(store,'other'),[])});
