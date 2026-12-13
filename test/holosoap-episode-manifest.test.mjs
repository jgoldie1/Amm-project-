import test from 'node:test';
import assert from 'node:assert/strict';
import {planEpisode} from '../lib/holosoap-episode-manifest.mjs';
test('timeline is contiguous and not approved',()=>{const r=planEpisode({episodeId:'pilot',scenes:[{id:'a',durationMs:1000},{id:'b',durationMs:2000}]});assert.equal(r.durationMs,3000);assert.equal(r.timeline[1].startMs,1000);assert.equal(r.publishApproved,false);assert.equal(r.renderApproved,false);});
test('reject invalid or duplicate scenes',()=>{for(const scenes of [[],[{id:'a',durationMs:-1}],Array(1),[{id:'a',durationMs:1},{id:'a',durationMs:1}]])assert.throws(()=>planEpisode({episodeId:'pilot',scenes}),RangeError);});
