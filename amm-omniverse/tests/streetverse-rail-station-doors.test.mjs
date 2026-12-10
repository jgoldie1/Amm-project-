import assert from 'node:assert/strict'
import test from 'node:test'
import {Scene} from 'three'
import {addStreetVerseChicagoFullRailNetwork3D} from '../src/runtime/StreetVerseChicagoFullRailNetwork3D.ts'

test('rail doors require a station and closing the doors cancels boarding', t => {
  t.mock.timers.enable({apis:['setTimeout']})
  const browser = new EventTarget()
  const globals = {
    window: browser,
    document: {createElement: () => ({getContext: () => null})},
    requestAnimationFrame: () => 1,
    cancelAnimationFrame: () => {},
  }
  for (const [key, value] of Object.entries(globals)) {
    const old = Object.getOwnPropertyDescriptor(globalThis, key)
    Object.defineProperty(globalThis, key, {configurable:true,writable:true,value})
    t.after(() => old ? Object.defineProperty(globalThis, key, old) : Reflect.deleteProperty(globalThis, key))
  }

  const scene = new Scene()
  const rail = addStreetVerseChicagoFullRailNetwork3D(scene)
  let state
  browser.addEventListener('tryamm:l-train-state', event => {state = event.detail})
  const send = (event, detail) => browser.dispatchEvent(new CustomEvent(event, {detail:{lineId:'red',...detail}}))
  const doors = open => send('tryamm:l-train-doors', {open})

  try {
    doors(true)
    assert.equal(state.doorsOpen, false)
    send('tryamm:transit-line-active', {stop:'95TH',stopIndex:0})
    assert.ok(state.distanceToStation > 3.5)
    doors(true)
    assert.equal(state.doorsOpen, false)

    const train = rail.group.children.find(child => child.userData.doorsOpen === false)
    assert.ok(train)
    train.position.x += state.distanceToStation
    doors(true)
    assert.equal(state.doorsOpen, true)
    doors(false)
    t.mock.timers.tick(700)
    send('tryamm:transit-operator-control', {throttle:0,brake:1})
    assert.equal(state.onboard, 0)

    doors(true)
    t.mock.timers.tick(700)
    send('tryamm:transit-operator-control', {throttle:0,brake:1})
    assert.ok(state.onboard > 0)
  } finally {
    rail.dispose()
  }
  assert.equal(scene.children.length, 0)
})
