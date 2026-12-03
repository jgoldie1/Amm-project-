import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import ts from 'typescript'

// Execute the actual runtime against the installed Rapier WASM engine.
// A minimal browser event target supplies only the window API this module uses.
test('Rapier concurrent installation, simulation, cleanup and reinstall', async()=>{
  const previous=Object.getOwnPropertyDescriptor(globalThis,'window')
  const browser=new EventTarget()
  Object.defineProperty(globalThis,'window',{configurable:true,writable:true,value:browser})
  let cleanup=()=>{}
  let cleanupAgain=()=>{}
  try{
    const source=readFileSync(new URL('../src/runtime/StreetVerseRapierPhysicsRuntime.ts',import.meta.url),'utf8')
    const compiled=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText
    // Data URL modules cannot resolve bare imports; use the installed package's resolved URL.
    const executable=compiled.replace(/(['"])@dimforge\/rapier3d-compat\1/g,JSON.stringify(import.meta.resolve('@dimforge/rapier3d-compat')))
    const {installStreetVerseRapierPhysics}=await import('data:text/javascript;base64,'+Buffer.from(executable).toString('base64'))
    let readyEvents=0
    browser.addEventListener('tryamm:rapier-physics-ready',()=>readyEvents++)
    const [owner,duplicate]=await Promise.all([installStreetVerseRapierPhysics(),installStreetVerseRapierPhysics()])
    cleanup=owner
    const api=browser.__TRYAMM_RAPIER_PHYSICS__
    assert.ok(api?.ready)
    assert.equal(readyEvents,1)
    duplicate()
    assert.equal(browser.__TRYAMM_RAPIER_PHYSICS__,api)
    const box={id:'regression-box',position:{x:0,y:5,z:0},halfExtents:{x:.5,y:.5,z:.5}}
    assert.equal(api.addBox(box),box.id)
    assert.equal(api.addBox(box),box.id)
    const before=api.getTransform(box.id)
    assert.ok(before)
    for(let i=0;i<180;i++)api.step(1/60)
    const after=api.getTransform(box.id)
    assert.ok(after.position.y<before.position.y)
    assert.ok(after.position.y>.35 && after.position.y<.75,'box settles on ground')
    api.setLinearVelocity(box.id,{x:2,y:2,z:0})
    api.applyImpulse(box.id,{x:1,y:1,z:0})
    for(let i=0;i<10;i++)api.step(1/60)
    assert.ok(api.getTransform(box.id).position.x>after.position.x)
    api.remove(box.id)
    assert.equal(api.getTransform(box.id),null)
    owner()
    owner()
    assert.equal(api.ready,false)
    assert.equal(browser.__TRYAMM_RAPIER_PHYSICS__,undefined)
    cleanupAgain=await installStreetVerseRapierPhysics()
    const next=browser.__TRYAMM_RAPIER_PHYSICS__
    assert.notEqual(next,api)
    assert.equal(readyEvents,2)
    assert.equal(next.getTransform(box.id),null)
    owner()
    assert.equal(browser.__TRYAMM_RAPIER_PHYSICS__,next)
  }finally{
    cleanupAgain()
    cleanup()
    if(previous)Object.defineProperty(globalThis,'window',previous)
    else delete globalThis.window
  }
})
