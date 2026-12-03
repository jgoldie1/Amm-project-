import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,mkdtempSync,writeFileSync,rmSync} from 'node:fs'
import ts from 'typescript'
import {spawnSync} from 'node:child_process'
import {pathToFileURL} from 'node:url'
import {tmpdir} from 'node:os'
import {join} from 'node:path'

// Separate processes isolate a WASM panic from subsequent cases.
for(const extent of [25,2500]){
  test('Independent Rapier ground simulation, half extent '+extent,()=>{
    const source=`
      import RAPIER from '@dimforge/rapier3d-compat';
      await RAPIER.init();
      const world=new RAPIER.World({x:0,y:-9.81,z:0});
      world.timestep=1/60;
      const ground=world.createRigidBody(RAPIER.RigidBodyDesc.fixed().setTranslation(0,-.25,0));
      world.createCollider(RAPIER.ColliderDesc.cuboid(${extent},.25,${extent}),ground);
      const box=world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(0,5,0));
      world.createCollider(RAPIER.ColliderDesc.cuboid(.5,.5,.5),box);
      for(let step=0;step<180;step++){
        try{world.step()}catch(error){throw new Error('Physics step '+step,{cause:error})}
      }
      const y=box.translation().y;
      if(!(y>.35&&y<.75))throw new Error('Unexpected landing height '+y);
      world.free();
    `;
    const result=spawnSync(process.execPath,['--input-type=module','-e',source],{cwd:new URL('../',import.meta.url),encoding:'utf8',timeout:30000});
    assert.ifError(result.error);
    assert.equal(result.status,0,result.stderr.slice(-4000));
  })
}

// Match the integration's material parameters and pre-step transform read
// independently, without the TypeScript wrapper or synthetic window.
for(const variant of ['materials','transform','combined']){
  test('Rapier integration differential: '+variant,()=>{
    const program=`
      import RAPIER from '@dimforge/rapier3d-compat';
      await RAPIER.init();
      const world=new RAPIER.World({x:0,y:-9.81,z:0});
      world.timestep=1/60;
      const ground=world.createRigidBody(RAPIER.RigidBodyDesc.fixed().setTranslation(0,-.25,0));
      const groundDesc=RAPIER.ColliderDesc.cuboid(2500,.25,2500);
      const boxDesc=RAPIER.ColliderDesc.cuboid(.5,.5,.5);
      if('${variant}'!=='transform'){
        groundDesc.setFriction(1);
        boxDesc.setRestitution(.05).setFriction(.85);
      }
      world.createCollider(groundDesc,ground);
      const box=world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(0,5,0));
      world.createCollider(boxDesc,box);
      if('${variant}'!=='materials'){
        const p=box.translation(), r=box.rotation();
        if(!Number.isFinite(p.y)||!Number.isFinite(r.w))throw new Error('Invalid transform');
      }
      for(let step=0;step<180;step++){
        try{world.step()}catch(error){throw new Error('Physics step '+step,{cause:error})}
      }
      const y=box.translation().y;
      if(!(y>.35&&y<.75))throw new Error('Unexpected landing height '+y);
      world.free();
    `;
    const result=spawnSync(process.execPath,['--input-type=module','-e',program],{cwd:new URL('../',import.meta.url),encoding:'utf8',timeout:30000});
    assert.ifError(result.error);
    assert.equal(result.status,0,result.stderr.slice(-4000));
  })
}

// Execute the actual runtime against the installed Rapier WASM engine.
// A minimal browser event target supplies only the window API this module uses.
test('Rapier concurrent installation, simulation, cleanup and reinstall', async()=>{
  const temp=mkdtempSync(join(tmpdir(),'tryamm-rapier-'))
  const previous=Object.getOwnPropertyDescriptor(globalThis,'window')
  const browser=new EventTarget()
  // WASM random-number initialization may select window.crypto when window exists.
  // Match real browsers rather than exposing an incomplete browser global.
  Object.defineProperty(browser,'crypto',{value:globalThis.crypto})
  Object.defineProperty(globalThis,'window',{configurable:true,writable:true,value:globalThis})
  const previousDispatch=Object.getOwnPropertyDescriptor(globalThis,'dispatchEvent')
  Object.defineProperty(globalThis,'dispatchEvent',{configurable:true,writable:true,value:browser.dispatchEvent.bind(browser)})
  let cleanup=()=>{}
  let cleanupAgain=()=>{}
  let originalFailure
  const cleanupErrors=[]
  let stage='load runtime'
  try{
    const source=readFileSync(new URL('../src/runtime/StreetVerseRapierPhysicsRuntime.ts',import.meta.url),'utf8')
    const compiled=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText
    // Data URL modules cannot resolve bare imports; use the installed package's resolved URL.
    const executable=compiled.replace(/(['"])@dimforge\/rapier3d-compat\1/g,JSON.stringify(import.meta.resolve('@dimforge/rapier3d-compat')))
    // Use an ordinary file module rather than a data URL for the WASM integration harness.
    const modulePath=join(temp,'runtime.mjs')
    writeFileSync(modulePath,executable)
    // Compare the exact compiled runtime in a fresh Node process, using the
    // real global object as window rather than a partial browser imitation.
    const childProgram=`
      globalThis.window=globalThis;
      const events=new EventTarget();
      globalThis.dispatchEvent=events.dispatchEvent.bind(events);
      const {installStreetVerseRapierPhysics}=await import(${JSON.stringify(pathToFileURL(modulePath).href)});
      const dispose=await installStreetVerseRapierPhysics();
      const api=globalThis.__TRYAMM_RAPIER_PHYSICS__;
      api.addBox({id:'child-box',position:{x:0,y:5,z:0},halfExtents:{x:.5,y:.5,z:.5}});
      for(let i=0;i<180;i++){
        try{api.step(1/60)}catch(error){throw new Error('Runtime child step '+i,{cause:error})}
      }
      const y=api.getTransform('child-box').position.y;
      if(!(y>.35&&y<.75))throw new Error('Unexpected runtime landing height '+y);
      dispose();
    `;
    const isolated=spawnSync(process.execPath,['--input-type=module','-e',childProgram],{encoding:'utf8',timeout:30000});
    // Log the independent runtime result even when the original test fails.
    console.log('Isolated full runtime status:',isolated.status,isolated.stderr.slice(-2000));
    assert.ifError(isolated.error);
    assert.equal(isolated.status,0,isolated.stderr.slice(-4000));
    const {installStreetVerseRapierPhysics}=await import(pathToFileURL(modulePath).href)
    let readyEvents=0
    browser.addEventListener('tryamm:rapier-physics-ready',()=>readyEvents++)
    stage='concurrent initialization'
    const [owner,duplicate]=await Promise.all([installStreetVerseRapierPhysics(),installStreetVerseRapierPhysics()])
    cleanup=owner
    const api=globalThis.__TRYAMM_RAPIER_PHYSICS__
    assert.ok(api?.ready)
    assert.equal(readyEvents,1)
    duplicate()
    assert.equal(globalThis.__TRYAMM_RAPIER_PHYSICS__,api)
    stage='create box'
    const box={id:'regression-box',position:{x:0,y:5,z:0},halfExtents:{x:.5,y:.5,z:.5}}
    assert.equal(api.addBox(box),box.id)
    assert.equal(api.addBox(box),box.id)
    const before=api.getTransform(box.id)
    assert.ok(before)
    stage='gravity and ground collision'
    for(let i=0;i<180;i++){
      stage='gravity and ground collision step '+i
      api.step(1/60)
    }
    const after=api.getTransform(box.id)
    assert.ok(after.position.y<before.position.y)
    assert.ok(after.position.y>.35 && after.position.y<.75,'box settles on ground')
    stage='velocity and impulse'
    api.setLinearVelocity(box.id,{x:2,y:2,z:0})
    api.applyImpulse(box.id,{x:1,y:1,z:0})
    for(let i=0;i<10;i++)api.step(1/60)
    assert.ok(api.getTransform(box.id).position.x>after.position.x)
    stage='remove box'
    api.remove(box.id)
    assert.equal(api.getTransform(box.id),null)
    stage='dispose first world'
    owner()
    owner()
    assert.equal(api.ready,false)
    assert.equal(globalThis.__TRYAMM_RAPIER_PHYSICS__,undefined)
    stage='reinstall'
    cleanupAgain=await installStreetVerseRapierPhysics()
    const next=globalThis.__TRYAMM_RAPIER_PHYSICS__
    assert.notEqual(next,api)
    assert.equal(readyEvents,2)
    assert.equal(next.getTransform(box.id),null)
    owner()
    assert.equal(globalThis.__TRYAMM_RAPIER_PHYSICS__,next)
  }catch(error){
    originalFailure=new Error('Rapier regression failed during '+stage,{cause:error})
  }finally{
    for(const dispose of [cleanupAgain,cleanup]){
      try{dispose()}catch(error){cleanupErrors.push(error)}
    }
    if(previous)Object.defineProperty(globalThis,'window',previous)
    else delete globalThis.window
    if(previousDispatch)Object.defineProperty(globalThis,'dispatchEvent',previousDispatch)
    else delete globalThis.dispatchEvent
    rmSync(temp,{recursive:true,force:true})
  }
  if(cleanupErrors.length){
    throw new AggregateError(originalFailure?[originalFailure,...cleanupErrors]:cleanupErrors,'Rapier regression cleanup failed; original stage: '+stage)
  }
  if(originalFailure)throw originalFailure
})
