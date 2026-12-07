import test from 'node:test';
import assert from 'node:assert/strict';
import {resolveJarvisNavigation} from '../src/runtime/jarvisNavigation.mjs';
test('nine explicit destinations resolve to local routes',()=>{
 for(const [label,path] of Object.entries({'streetverse':'/streetverse?core=1','soul ascension':'/soul-ascension-games.html','holo lab':'/holo-lab','aniyah studio':'/aniyah-studio','guardian':'/guardian','workstation':'/workstation','omni box':'/omni-box','live center':'/live','asset factory':'/asset-factory'})){
 const result=resolveJarvisNavigation('Jarvis, open '+label+'.');assert.equal(result.route,path);assert.equal(result.requiresUserActivation,true);assert.equal(result.executionVerified,false);
 }
});
test('reject ambiguous, external and unsupported navigation',()=>{for(const q of ['do not open StreetVerse','how do I open streetverse','open https://evil.example','open constructor','open __proto__','open streetverse and transfer money','delete account','open /admin',null,'a'.repeat(4001)])assert.equal(resolveJarvisNavigation(q),null)});
