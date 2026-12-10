import {previewManufacturing} from './quantum-manufacturing-pilot.mjs';
const lineage=Object.freeze([['west-side','d85e220c4317b0522bcd386d8449fc9c9887cdc8'],['chicago-77','d85e220c4317b0522bcd386d8449fc9c9887cdc8'],['illinois','d85e220c4317b0522bcd386d8449fc9c9887cdc8'],['usa','d85e220c4317b0522bcd386d8449fc9c9887cdc8'],['world','20ec96d496878020d3bb06e6caae474f8378feec'],['world-forger','4a015192de6d9b93f1eaf854cca60628376c09e5'],['oracle','87e58e8d964b991a40cd4cc78026992c633f08e1'],['cursor-construct','87e58e8d964b991a40cd4cc78026992c633f08e1'],['neighborhood','f569fedfe2b75aab84cdc3de8e2a0954f5e03197'],['glb-city','577e98d6516e1c353882221548eaaeed9a11bafa'],['time-machine','e87e34d418cd295158e6b33b455f05eacdc7af1d']]);
export function builderLineage(){return lineage.map(([id,commit])=>({id,commit,status:'HISTORICAL_REFERENCE',runtimeVerified:false}));}
export function previewWestSide({blocks=2,edits=[]}={}){
 return {builder:'west-side',district:'chicago-circle-park',nextTarget:'greenville-university',manufacturing:previewManufacturing({projectId:'chicago-circle-park',blocks,edits}),historicalAdaptersConnected:false,expansionApproved:false,publishApproved:false};
}
