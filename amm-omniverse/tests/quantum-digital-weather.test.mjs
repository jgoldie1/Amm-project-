import test from 'node:test'
import assert from 'node:assert/strict'
import {forecastDigitalWeather} from '../api/_lib/quantum-digital-weather.js'
const now=1800000000000
const samples=()=>[now-120000,now-60000,now].map((observedAt,i)=>({observedAt,cpuPercent:30+i*10,memoryPercent:40,storagePercent:30,errorPercent:0.1,latencyMs:100,trafficUtilizationPercent:20+i*10}))
test('rising traffic and CPU generate early warnings without claiming current outage',()=>{const r=forecastDigitalWeather(samples(),{now});assert.equal(r.state,'warning');assert.equal(r.metrics.cpuPercent.observedLevel,'normal');assert.equal(r.metrics.cpuPercent.forecastLevel,'critical');assert.equal(r.forecastIsEstimate,true);assert.equal(r.automaticScaling,false)})
test('actual critical pressure is distinguished from predicted pressure',()=>{const s=samples();s[2].memoryPercent=99;const r=forecastDigitalWeather(s,{now});assert.equal(r.state,'critical');assert.equal(r.metrics.memoryPercent.observedLevel,'critical')})
test('missing, stale, future and repeated observations fail closed',()=>{for(const mutate of [s=>delete s[0].latencyMs,s=>s[0].observedAt=now-600001,s=>s[2].observedAt=now+1,s=>s[1].observedAt=s[0].observedAt,s=>s[0].cpuPercent=101]){const s=samples();mutate(s);assert.equal(forecastDigitalWeather(s,{now}).state,'unknown')}})
test('stable low pressure remains normal',()=>{const s=samples();for(const x of s){x.cpuPercent=20;x.trafficUtilizationPercent=20}const r=forecastDigitalWeather(s,{now});assert.equal(r.state,'normal');assert.equal(r.warnings.length,0);assert.equal(r.automaticDeployment,false)})
