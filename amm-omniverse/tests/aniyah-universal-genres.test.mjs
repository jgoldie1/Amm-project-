import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {GENRE_PROFILES} from '../src/lib/music/universalImmersiveMusic.ts';
import {ARRANGEMENT_GENRES,getGenreArrangement} from '../src/lib/music/genre-arrangements.mjs';
import {renderInstrumental} from '../src/lib/music/instrumental-preview.mjs';
import {renderEffectPreview} from '../src/lib/music/effect-preview.mjs';
import {analyzePCM} from '../src/lib/music/audio-master.mjs';
const hash=b=>createHash('sha256').update(new Uint8Array(b)).digest('hex');
test('all original genre profiles render distinct finite four-stem arrangements at identical tempo and key',()=>{
 assert.deepEqual([...ARRANGEMENT_GENRES].sort(),[...GENRE_PROFILES].sort());
 assert.equal(GENRE_PROFILES.length,17);
 const hashes=new Set();
 for(const genre of GENRE_PROFILES){
  const result=renderInstrumental({genre,bpm:120,root:60,bars:1});
  assert.equal(result.genre,genre);
  assert.equal(result.tracks.length,4);
  for(const track of result.tracks){
   assert.equal(track.length,44100);
   assert.ok(analyzePCM([track]).rms>.001,genre);
  }
  assert.equal(result.wav.byteLength,88244);
  hashes.add(hash(result.wav));
 }
 assert.equal(hashes.size,17);
});
test('profile default tempo is used and explicit tempo override remains available',()=>{
 assert.equal(renderInstrumental({genre:'jazz',bars:1}).bpm,getGenreArrangement('jazz').tempo);
 assert.equal(renderInstrumental({genre:'jazz',bpm:100,bars:1}).bpm,100);
 assert.throws(()=>renderInstrumental({genre:'__proto__'}));
 assert.throws(()=>renderInstrumental({genre:'unknown'}));
});
test('genre choices reach the existing dry and processed effect previews',()=>{
 const a=renderEffectPreview({genre:'gospel',bpm:120,type:'delay',strength:.4});
 const b=renderEffectPreview({genre:'hip-hop-trap',bpm:120,type:'delay',strength:.4});
 assert.notEqual(hash(a.dryWav),hash(b.dryWav));
 assert.notEqual(hash(a.wetWav),hash(b.wetWav));
 assert.notEqual(hash(a.dryWav),hash(a.wetWav));
 assert.equal(a.durationSeconds,b.durationSeconds);
 assert.equal(hash(a.wetWav),hash(renderEffectPreview({genre:'gospel',bpm:120,type:'delay',strength:.4}).wetWav));
});
