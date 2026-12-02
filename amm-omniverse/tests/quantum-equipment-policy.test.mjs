import test from 'node:test';
import assert from 'node:assert/strict';
import {equipmentSlots,panelState,attachmentRequest} from '../src/runtime/quantumEquipmentPolicy.mjs';
const items=[{id:'camera',kind:'media',quantity:1,quickSlotCompatible:true},{id:'kit',kind:'tool',quantity:1,quickSlotCompatible:true},{id:'missing',kind:'tool',quantity:0,quickSlotCompatible:true}];
test('career selects accessible items',()=>assert.equal(equipmentSlots(items,[],'mechanic')[0].id,'kit'));
test('favorites cannot grant items',()=>assert.deepEqual(equipmentSlots(items,['missing','fake','camera']).map(x=>x.id),['camera','kit']));
test('slot limit defaults to four',()=>assert.equal(equipmentSlots(Array.from({length:10},(_,i)=>({...items[0],id:String(i)})),[],'',99).length,4));
test('panel lifecycle',()=>{assert.equal(panelState('expanded','minimize'),'minimized');assert.equal(panelState('minimized','restore'),'expanded');assert.equal(panelState('expanded','close'),'closed')});
test('attachment is only a validated request',()=>{assert.equal(attachmentRequest(items,'missing','bj','hand'),null);assert.equal(attachmentRequest(items,'camera','bj','hand').requiresRuntimeValidation,true)});
