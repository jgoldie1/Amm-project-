'use strict';
const {createChicagoRegistry,buildNeighborhoodJob}=require('../lib/world-compiler');
const fs=require('node:fs');
const limit=Number(process.env.WORLD_PLAN_LIMIT||1);
if(!Number.isInteger(limit)||limit<1||limit>4)throw new RangeError('Invalid batch limit');
const registry=createChicagoRegistry();
const order=['Near West Side','The Loop','Hyde Park','Austin'];
const jobs=order.slice(0,limit).map(name=>{const area=registry.find(a=>a.name===name);if(!area)throw new Error('Missing district');return {state:'PLAN_GENERATED',executionVerified:false,job:buildNeighborhoodJob(area)};});
fs.writeFileSync('world-plan-evidence.json',JSON.stringify({schemaVersion:1,revision:process.env.GITHUB_SHA||null,generatedAt:new Date().toISOString(),jobs,publishApproved:false},null,2));
