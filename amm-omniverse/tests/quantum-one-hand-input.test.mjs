import test from 'node:test';
import assert from 'node:assert/strict';
import {permitsXRHand,oneHandNavigationStep} from '../src/runtime/QuantumOneHandXR.ts';
import {applyHoloQphKey} from '../src/lib/qph/holoInput.ts';
import {mapInputKey,reviewInputPilot,HARDWARE_PILOT_GATES} from '../src/lib/qph/quantumInputPilot.ts';
import {runQPH} from '../src/lib/qph/qph-interpreter.mjs';
test('select handedness by source metadata, never by controller index',()=>{
 assert.equal(permitsXRHand('right','right'),true);
 assert.equal(permitsXRHand('right','left'),false);
 assert.equal(permitsXRHand('right','none'),false);
 assert.equal(permitsXRHand('left',undefined),false);
 assert.equal(permitsXRHand('both','none'),true);
});
test('single navigation taps are bounded and orientation-relative',()=>{
 const a=oneHandNavigationStep('forward',0);assert.equal(Math.abs(a.x),0);assert.equal(a.z,-.5);
 const b=oneHandNavigationStep('forward',Math.PI/2);assert.ok(Math.abs(b.x+.5)<1e-10);
 assert.equal(oneHandNavigationStep('turn-left',0).yawDelta,Math.PI/12);
 assert.deepEqual(oneHandNavigationStep('stop',0),{x:0,z:0,yawDelta:0});
 for(const action of ['forward','backward','left','right']){const step=oneHandNavigationStep(action,1.2);assert.ok(Math.abs(Math.hypot(step.x,step.z)-.5)<1e-10)}
 assert.throws(()=>oneHandNavigationStep('forward',NaN));
});
test('one-hand holographic keypad produces executable QPH, replaces selections and preserves Unicode',()=>{
 let s='';
 for(const k of ['PRINT','4','2'])s=applyHoloQphKey(s,k).source;
 assert.deepEqual(runQPH(s).output,[42]);
 assert.equal(applyHoloQphKey('𐤀𐤁','Backspace').source,'𐤀');
 assert.equal(applyHoloQphKey('PRINT 42','7',6,8).source,'PRINT 7');
 assert.throws(()=>applyHoloQphKey('𐤀','Backspace',1,1));
 assert.throws(()=>applyHoloQphKey('','unsupported'));
 assert.throws(()=>applyHoloQphKey('a'.repeat(8192),'a'));
});
test('physical keyboard maps known positions and final Hebrew forms',()=>{
 assert.equal(mapInputKey('KeyQ','paleo'),'𐤀');
 assert.equal(mapInputKey('KeyQ','modern'),'א');
 assert.equal(mapInputKey('BracketLeft','modern'),'ץ');
 assert.equal(mapInputKey('KeyQ','coding'),'𐤀 ');
 assert.equal(mapInputKey('KeyQ','coding',true),'Q');
 assert.equal(mapInputKey('KeyQ','english'),'q');
 assert.equal(mapInputKey('F1','paleo'),null);
});
test('hardware pilot assumptions do not authorize purchase or checkout',()=>{
 const r=reviewInputPilot({productId:'qph-wireless',quantity:100,landedUnitCostCents:2200,reportedGates:[...HARDWARE_PILOT_GATES]});
 assert.equal(r.assumedGrossCents,499900);assert.equal(r.assumedContributionCents,279900);
 for(const key of ['supplierQuoteVerified','demandVerified','hardwareCertified','purchaseAuthorized','checkoutEnabled'])assert.equal(r[key],false);
 assert.throws(()=>reviewInputPilot({productId:'qph-pro',quantity:0,landedUnitCostCents:2000,reportedGates:[]}));
});
