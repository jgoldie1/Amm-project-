import fs from 'node:fs'
import assert from 'node:assert/strict'

const lib=fs.readFileSync(new URL('../api/_lib/meshy.js',import.meta.url),'utf8')
const rig=fs.readFileSync(new URL('../api/meshy/rig.js',import.meta.url),'utf8')
const rigTask=fs.readFileSync(new URL('../api/meshy/rig-task.js',import.meta.url),'utf8')
const animation=fs.readFileSync(new URL('../api/meshy/animation.js',import.meta.url),'utf8')
const animationTask=fs.readFileSync(new URL('../api/meshy/animation-task.js',import.meta.url),'utf8')
const factory=fs.readFileSync(new URL('../src/runtime/MeshyRigFactory.ts',import.meta.url),'utf8')

for(const token of ['/rigging','/animations','createMeshyRiggingTask','getMeshyRiggingTask','rigged_character_glb_url','walking_glb_url','running_glb_url'])assert.ok(lib.includes(token),'Meshy provider helper missing '+token)
for(const src of [rig,rigTask,animation,animationTask])assert.ok(src.includes('requireUser'),'Meshy rig/animation route must require authenticated user')
assert.ok(rig.includes('keyExposed:false'),'rigging route must not expose provider key')
assert.ok(animation.includes('keyExposed:false'),'animation route must not expose provider key')
for(const token of ['/api/meshy/rig','/api/meshy/rig-task','/api/meshy/animation','/api/meshy/animation-task','SV_HERO_BJ_STUBBS_V6.glb','STREETVERSE_MESHY_CHARACTER_SLOTS','publishOnlyAfterSucceeded:true','neverInventProviderTaskIds:true'])assert.ok(factory.includes(token),'rig factory missing '+token)
assert.ok(factory.includes('rigAfterTextOrImageGeneration:true'),'base mesh must be rigged after generation')
console.log('MESHY RIG + ANIMATION PIPELINE CONTRACT PASS')

const serverFactory=fs.readFileSync(new URL('../api/_lib/meshy-factory.js',import.meta.url),'utf8')
assert.ok(serverFactory.includes('generationCredits:totalGenerationCredits'),'Persist generation baseline before rig submission')
assert.ok(serverFactory.includes('knownBaseline?generationCredits+rigCredits'),'Rig total must use immutable generation baseline')
assert.equal(serverFactory.split('provider_credits:accountedCredits').length-1,2,'Both pending and completed rig polls must use the same accounting')
assert.ok(!serverFactory.includes('provider_credits:Number(job.provider_credits||0)+Number(snapshot.consumedCredits||0)'),'Repeated cumulative credit addition is forbidden')
assert.ok(serverFactory.includes('creditReconciliationRequired:!knownBaseline'),'Legacy totals require reconciliation')

assert.equal(serverFactory.split("error_code:'provider_submission_recovery_required'").length-1,5,'All five uncertain paid submission paths must require reconciliation')
for(const token of ["stage:'queued',progress:0,error_code:'retryable_generation_submit'","stage:'generating',progress:56,error_code:'retryable_rig_submit'","error_code:'retryable_text_refine_submit'","error_code:'retryable_import_rig_submit'"])assert.ok(!serverFactory.includes(token),'Unsafe automatic paid resubmission: '+token)
assert.ok(serverFactory.includes('generationCredits:snapshot.consumedCredits'),'Imported assets preserve credit baseline')
