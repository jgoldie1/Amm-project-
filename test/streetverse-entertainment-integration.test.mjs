import test from 'node:test';
import assert from 'node:assert/strict';
import {entertainmentPlan,startOriginalArtistCareer} from '../lib/streetverse-entertainment-integration.mjs';
test('music references remain unlicensed and original career completes',()=>{const p=entertainmentPlan();assert.equal(p.artistReferences.length,14);assert.ok(p.artistReferences.every(a=>!a.avatarApproved&&!a.voiceApproved&&!a.recordingApproved));assert.equal(p.missions.length,7);const c=startOriginalArtistCareer('original-artist');for(let i=0;i<7;i++)c.choose('A');assert.equal(c.view().completed,true);assert.equal(p.publishApproved,false);});
