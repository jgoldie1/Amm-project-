import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('../api/domains/provision.js',import.meta.url),'utf8');
test('domain payment cannot be asserted by browser',()=>{
 assert.doesNotMatch(source,/req\.body\??\.paymentVerified/);
 assert.match(source,/paymentVerified:\s*false/);
 assert.match(source,/if\(!readiness\.paymentVerified\)return res\.status\(423\)/);
});
