import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {destinations,resolveJarvisLocalCommand} from '../src/runtime/JarvisLocalCommands.ts'
test('all 15 commands map uniquely to internal allowlisted paths',()=>{
 assert.equal(destinations.length,15)
 assert.equal(new Set(destinations.map(x=>x.command)).size,15)
 for(const d of destinations){assert.equal(resolveJarvisLocalCommand('Jarvis, '+d.command.toUpperCase()+'!'),d);assert.match(d.url,/^\/(?!\/)/);assert.equal(new URL(d.url,'https://tryamm.online').origin,'https://tryamm.online')}
})
test('reject external navigation and unauthorized operations',()=>{
 for(const text of ['open https://example.com','open //example.com','send money','start livestream','delete account','open live; send money','javascript:alert(1)',''])assert.equal(resolveJarvisLocalCommand(text),undefined)
 assert.equal(resolveJarvisLocalCommand('open metahuman')?.name,'ARIA')
})
test('panel preserves local-only speech, explicit link and accessible controls',()=>{
 const s=readFileSync(new URL('../src/components/JarvisLocalPanel.tsx',import.meta.url),'utf8')
 assert.match(s,/resolveJarvisLocalCommand\(text\)/)
 assert.match(s,/next\.processLocally=true/)
 assert.match(s,/voice=>voice\.localService/)
 assert.match(s,/href=\{destination\.url\}/)
 assert.match(s,/minHeight:48/)
 assert.match(s,/disabled=\{listening\}/)
 assert.doesNotMatch(s,/\bfetch\s*\(|\/api\/ai\//)
})
