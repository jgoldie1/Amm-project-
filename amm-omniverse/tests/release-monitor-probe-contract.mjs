import assert from 'node:assert/strict';
import fs from 'node:fs';

const source = fs.readFileSync(new URL('../../.github/workflows/tryamm-release-monitor.yml', import.meta.url), 'utf8');

assert.match(source, /https:\/\/tryamm\.online\/streetverse/, 'release monitor must probe StreetVerse directly');
assert.match(source, /STREET_OK=false/, 'release monitor must track StreetVerse independently');
assert.match(source, /grep -Eqi 'TRYAMM StreetVerse Safe World\|streetverseSafe-'/, 'StreetVerse probe must verify the production surface marker');
assert.match(source, /grep -Eqi '<div\[\^>\]\+id="root"'/, 'app-shell probe must accept a hydrated or canary-filled root');
assert.doesNotMatch(source, /<div id="root"><\/div>/, 'release monitor must not require an empty React root');
assert.match(source, /\$STREET_OK" != true/, 'release status must fail when StreetVerse itself is unavailable');
assert.match(source, /StreetVerse reachable: \*\*\$STREET_OK\*\*/, 'release blocker issue must report StreetVerse separately');


for (const [route, variable, output] of [
  ['/all-american-university','UNIVERSITY_OK','university_ok'],
  ['/app','BUSINESS_OK','business_ok'],
  ['/holohuman.html','HOLOHUMAN_OK','holohuman_ok'],
]) {
  assert(source.includes('check_public_page '+route+' '), 'canonical route must be independently checked: '+route);
  assert(source.includes('[ "'+String.fromCharCode(36)+variable+'" != true ]'), 'missing destination must block release monitor: '+route);
  assert(source.includes('echo "'+output+'='+String.fromCharCode(36)+variable+'"'), 'route result must be reported: '+route);
}
assert(source.includes('grep -Eqi "$marker" "$response"'), 'HTTP 200 alone must not count as a destination pass');
assert(source.includes("curl --proto '=https'"), 'canonical probes must use HTTPS');

console.log('Release monitor production probe contract: PASS');
