// Bounded production-build validation; no network requests or third-party dependencies.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';

function inspect(config, pages, exists) {
  const errors = new Set();
  for (const route of config.routes ?? []) {
    if (typeof route.dest === 'string' && /^\/[a-zA-Z0-9/_-]+\.html$/.test(route.dest) && !exists(route.dest)) {
      errors.add(`Missing configured page: ${route.dest}`);
    }
  }
  for (const [name, html] of pages) {
    for (const match of html.matchAll(/<(?:script|link)\b[^>]*>/gi)) {
      const attr = /\b(?:src|href)\s*=\s*["']([^"']+)["']/i.exec(match[0]);
      if (!attr) continue;
      let url;
      try { url = new URL(attr[1], `https://link-guardian.invalid/${name}`); } catch { continue; }
      if (url.origin !== 'https://link-guardian.invalid' || !url.pathname.startsWith('/assets/')) continue;
      if (!exists(url.pathname)) errors.add(`Missing bundled asset: ${name} -> ${url.pathname}`);
    }
  }
  return [...errors].sort();
}
const fixture = {routes:[{src:'/',dest:'/index.html'},{src:'/school',dest:'/school.html'}]};
const files = new Set(['/index.html','/school.html','/assets/main.js','/assets/theme.css']);
const fixturePages = [['index.html','<script src="/assets/main.js"></script><link href="./assets/theme.css?x=1#top"><script src="https://example.com/assets/remote.js"></script>']];
assert.deepEqual(inspect(fixture,fixturePages,p=>files.has(p)),[]);
assert.equal(inspect(fixture,fixturePages,p=>files.has(p)&&p!=='/school.html').length,1);
assert.equal(inspect(fixture,fixturePages,p=>files.has(p)&&p!=='/assets/main.js').length,1);
assert.equal(inspect(fixture,fixturePages,p=>files.has(p)&&p!=='/assets/theme.css').length,1);
if (process.argv.includes('--self-test')) {
  console.log('Link Guardian: 4 fixture tests passed');
} else {
  const root = fileURLToPath(new URL('../', import.meta.url));
  const dist = path.join(root,'dist');
  const config = JSON.parse(fs.readFileSync(path.join(root,'vercel.json'),'utf8'));
  const pages = fs.readdirSync(dist,{withFileTypes:true}).filter(e=>e.isFile()&&e.name.endsWith('.html')).map(e=>[e.name,fs.readFileSync(path.join(dist,e.name),'utf8')]);
  if (!pages.length) throw new Error('No built HTML pages found');
  const errors = inspect(config,pages,p=>{try{return fs.statSync(path.join(dist,p.slice(1))).isFile()}catch{return false}});
  if (errors.length) { console.error(errors.join('\n')); process.exitCode=1; }
  else console.log('Link Guardian passed for '+pages.length+' built HTML pages');
}
