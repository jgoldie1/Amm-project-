import test from 'node:test'
import assert from 'node:assert/strict'
import {selectQuantumLocalVoice,quantumVoiceSettings} from '../src/runtime/QuantumVoiceLabCore.mjs'
const voices=[{localService:true,lang:'en-US',voiceURI:'en'},{localService:true,lang:'sw-KE',voiceURI:'sw'},{localService:false,lang:'ja-JP',voiceURI:'remote'},{localService:true,lang:'zh-Hant-TW',voiceURI:'traditional'}]
test('translation voice selection never substitutes an unrelated or remote voice',()=>{
 assert.equal(selectQuantumLocalVoice(voices,{languageTag:'sw'}).voiceURI,'sw')
 assert.equal(selectQuantumLocalVoice(voices,{languageTag:'ja'}),null)
 assert.equal(selectQuantumLocalVoice(voices,{languageTag:'zh-Hans'}),null)
 assert.equal(selectQuantumLocalVoice(voices,{languageTag:'sw-TZ'}),null)
 assert.equal(selectQuantumLocalVoice(voices,{languageTag:'bad<script>'}),null)
})
test('VoiceLab preferences and bounded speed and pitch',()=>{
 assert.equal(selectQuantumLocalVoice(voices,{preferredURI:'sw'}).voiceURI,'sw')
 assert.equal(selectQuantumLocalVoice(voices,{deviceLanguage:'en-US'}).voiceURI,'en')
 assert.deepEqual(quantumVoiceSettings(99,-1),{rate:1.5,pitch:.5})
 assert.deepEqual(quantumVoiceSettings(NaN,Infinity),{rate:1,pitch:1})
})
