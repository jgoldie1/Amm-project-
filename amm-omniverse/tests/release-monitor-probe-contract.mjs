import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const source = fs.readFileSync(new URL('../../.github/workflows/tryamm-release-monitor.yml', import.meta.url), 'utf8');

assert.match(source, /https:\/\/tryamm\.online\/streetverse/, 'release monitor must probe StreetVerse directly');
assert.match(source, /STREET_OK=false/, 'release monitor must track StreetVerse independently');
assert.match(source, /if \[ "\$STREET_CODE" = "200" \] && timeout \d+s node/);
assert.match(source, /then STREET_OK=true; fi/);
assert.equal(source.match(/STREET_OK=true/g)?.length,1,'No shell-only success path');
assert.match(source, /Runtime\.evaluate/);
assert.match(source, /if\(result\?\.value===true\)\{process\.exitCode=0;return\}/);
const predicate = source.match(/const expression=`([^`]+)`/)?.[1];
assert.ok(predicate,'Missing browser-side release check');
// Exercise the actual DOM predicate with browser-shaped fixtures.
const url='https://tryamm.online/streetverse';
const element=(label,visible=true)=>({innerText:'',getAttribute:()=>label,getClientRects:()=>visible?[{}]:[]});
const joystick=element('StreetVerse analog joystick'), assistant=element('Open HoloGPT');
const rendered=(labels,buttons,href=url)=>runInNewContext(predicate,{
  location:{href},document:{querySelectorAll:selector=>selector==='button'?buttons:selector==='[aria-label]'?labels:[]}
},{timeout:500});
assert.equal(rendered([joystick],[assistant]),true);
assert.equal(rendered([],[]),false);
assert.equal(rendered([joystick],[]),false);
assert.equal(rendered([],[assistant]),false);
assert.equal(rendered([element('StreetVerse analog joystick',false)],[assistant]),false);
assert.equal(rendered([joystick],[element('HoloGPT',false)]),false);
assert.equal(rendered([joystick],[assistant],url+'/login'),false);
assert.match(source, /grep -Eqi '<div\[\^>\]\+id="root"'/, 'app-shell probe must accept a hydrated or canary-filled root');
assert.doesNotMatch(source, /<div id="root"><\/div>/, 'release monitor must not require an empty React root');
assert.match(source, /\$STREET_OK" != true/, 'release status must fail when StreetVerse itself is unavailable');
assert.match(source, /StreetVerse reachable: \*\*\$STREET_OK\*\*/, 'release blocker issue must report StreetVerse separately');

console.log('Release monitor production probe contract: PASS');
