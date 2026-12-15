import assert from 'node:assert/strict';
import fs from 'node:fs';

const source = fs.readFileSync(new URL('../../.github/workflows/tryamm-release-monitor.yml', import.meta.url), 'utf8');

assert.match(source, /https:\/\/tryamm\.online\/streetverse/, 'release monitor must probe StreetVerse directly');
assert.match(source, /STREET_OK=false/, 'release monitor must track StreetVerse independently');
assert.match(source, /grep -Fq 'manifest\.streetverse\.json'/, 'StreetVerse must expose canonical manifest selection');
assert.match(source, /grep -Fq 'StreetVerse — Living World Game'/, 'StreetVerse must expose canonical route title');
assert.match(source, /! grep -Eqi 'TRYAMM StreetVerse Safe World\|streetverseSafe-'/, 'Legacy safe surface must not satisfy canonical shell probe');
assert.match(source, /gameplay requires separate browser acceptance/, 'HTTP must not certify gameplay');
assert.match(source, /grep -Eqi '<div\[\^>\]\+id="root"'/, 'app-shell probe must accept a hydrated or canary-filled root');
assert.doesNotMatch(source, /<div id="root"><\/div>/, 'release monitor must not require an empty React root');
assert.match(source, /\$STREET_OK" != true/, 'release status must fail when StreetVerse itself is unavailable');
assert.match(source, /StreetVerse canonical shell reachable: \*\*\$STREET_OK\*\*/, 'release blocker issue must report StreetVerse separately');

console.log('Release monitor production probe contract: PASS');
