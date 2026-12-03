import {test,expect} from '@playwright/test'
import {readdirSync,statSync} from 'node:fs'
import {resolve} from 'node:path'

test('production physics downloads external WASM and completes lifecycle',async({page,baseURL})=>{
  const assets=resolve('dist/assets')
  const files=readdirSync(assets)
  const runtime=files.find(name=>/^StreetVerseRapierPhysicsRuntime-.*\.js$/.test(name))
  const wasm=files.find(name=>/^rapier-engine-.*\.wasm$/.test(name))
  expect(runtime).toBeTruthy()
  expect(wasm).toBeTruthy()
  expect(statSync(resolve(assets,runtime!)).size).toBeLessThan(650*1024)
  // Use an empty same-origin document to avoid app bootstrap side effects.
  await page.route('**/__rapier_regression__',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><title>Physics acceptance</title>'}))
  await page.goto(new URL('/__rapier_regression__',baseURL!).href)
  const response=page.waitForResponse(r=>r.url().endsWith('/'+wasm))
  const result=await page.evaluate(async(path)=>{
    const {installStreetVerseRapierPhysics}=await import(/* @vite-ignore */ path)
    const [dispose,duplicate]=await Promise.all([installStreetVerseRapierPhysics(),installStreetVerseRapierPhysics()])
    const api=window.__TRYAMM_RAPIER_PHYSICS__!
    duplicate()
    api.addBox({id:'browser-box',position:{x:0,y:5,z:0},halfExtents:{x:.5,y:.5,z:.5}})
    for(let i=0;i<180;i++)api.step(1/60)
    const landed=api.getTransform('browser-box')!.position.y
    api.setLinearVelocity('browser-box',{x:2,y:2,z:0})
    api.applyImpulse('browser-box',{x:1,y:1,z:0})
    for(let i=0;i<10;i++)api.step(1/60)
    const moved=api.getTransform('browser-box')!.position.x
    api.remove('browser-box')
    const removed=api.getTransform('browser-box')===null
    dispose()
    dispose()
    const disposed=!api.ready&&!window.__TRYAMM_RAPIER_PHYSICS__
    const again=await installStreetVerseRapierPhysics()
    const fresh=window.__TRYAMM_RAPIER_PHYSICS__!==api
    again()
    return {landed,moved,removed,disposed,fresh}
  },'/assets/'+runtime)
  expect((await response).ok()).toBeTruthy()
  expect(result.landed).toBeGreaterThan(.35)
  expect(result.landed).toBeLessThan(.75)
  expect(result.moved).toBeGreaterThan(0)
  expect(result.removed).toBeTruthy()
  expect(result.disposed).toBeTruthy()
  expect(result.fresh).toBeTruthy()
})
