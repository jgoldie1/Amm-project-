import test from 'node:test';
import assert from 'node:assert/strict';
import {compilePropertyProject} from '../src/lib/quantum-property-project.mjs';
import {preparePropertyAsset,verifyPropertyAsset} from '../src/lib/quantum-property-asset-contract.mjs';
test('property handoff verifies deterministic content without granting publication',async()=>{
 const a=await preparePropertyAsset(compilePropertyProject());
 const b=await preparePropertyAsset(compilePropertyProject());
 assert.equal(a.manifest.assetId,b.manifest.assetId);
 assert.equal(await verifyPropertyAsset(a),true);
 for(const flag of ['navigationVerified','collisionVerified','rightsVerified','runtimeVerified','publishApproved','commercialDeliveryAuthorized'])assert.equal(a.manifest[flag],false);
});
test('modified bytes fail integrity',async()=>{const a=await preparePropertyAsset(compilePropertyProject());new Uint8Array(a.bytes)[a.bytes.byteLength-1]^=1;assert.equal(await verifyPropertyAsset(a),false);});
test('wrong units and byte count fail',async()=>{const a=await preparePropertyAsset(compilePropertyProject());for(const patch of [{units:'feet'},{byteLength:1},{assetId:'wrong'}])assert.equal(await verifyPropertyAsset({...a,manifest:{...a.manifest,...patch}}),false);});
