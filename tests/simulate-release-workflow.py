"""Offline integration test of the workflow's shell step using HTTP and browser protocol fixtures."""
from pathlib import Path
import os, tempfile, subprocess, textwrap
import yaml

ROOT=Path(__file__).resolve().parents[1]
YAML=ROOT/'.github/workflows/tryamm-release-monitor.yml'
workflow=yaml.safe_load(YAML.read_text())
steps=workflow['jobs']['probe-production']['steps']
for step in steps:
    if step.get('shell')=='bash':
        subprocess.run(['bash','-n'],input=step['run'],text=True,check=True)
probe=next(s['run'] for s in steps if s.get('id')=='probe')
EXPECTED='269cf5ff0660a153df0945dbf9b403b800ede5a0'
OLD='5c650e97734ffa20247a517f4acc4d22eb2f37a9'
with tempfile.TemporaryDirectory() as tmp:
    d=Path(tmp)
    curl=d/'curl'
    curl.write_text("""#!/usr/bin/env python3
import json,os,sys
from pathlib import Path
args=sys.argv[1:]
url=args[-1]; out=Path(args[args.index('-o')+1])
if url.endswith('/api/system/release'):
    body=json.dumps(dict(ok=True,commitSha=os.environ['FIXTURE_SHA'],environment='production',branch='main'))
elif url.endswith('/api/ai/health'): body='{"ok":true}'
elif url.endswith('/api/ai/selftest'): body='{"ok":true,"degraded":false,"model":"fixture","provider":"fixture"}'
else: body='<div id="root">fixture</div>'
out.write_text(body); print('200',end='')
""")
    chrome=d/'google-chrome'
    chrome.write_text("""#!/usr/bin/env python3
import os,sys,json
if '--version' in sys.argv:
    sys.exit(1 if os.environ.get('BROWSER_FIXTURE')=='missing' else 0)
src=os.fdopen(3,'rb',buffering=0); dst=os.fdopen(4,'wb',buffering=0)
buf=b''; opened=False
while (chunk:=src.read(4096)):
    buf+=chunk
    while b'\\0' in buf:
        raw,buf=buf.split(b'\\0',1); m=json.loads(raw.decode()); method=m['method']
        if method=='Target.createTarget': result={'targetId':'fixture'}
        elif method=='Target.attachToTarget': result={'sessionId':'fixture'}
        elif method=='Page.navigate': result={'frameId':'fixture'}
        elif method=='Runtime.evaluate':
            if 'menu.click()' in m['params']['expression']: opened=True; value=True
            else: value=opened
            result={'result':{'value':value}}
        else: raise RuntimeError(method)
        dst.write(json.dumps({'id':m['id'],'result':result}).encode()+b'\\0')
""")
    for p in [curl,chrome]: p.chmod(0o755)
    for name,observed,browser,status,reason in [
        ('matching production SHA',EXPECTED,'available','GREEN','none'),
        ('stale production SHA',OLD,'available','BLOCKED','STALE_PRODUCTION_REVISION'),
        ('browser unavailable',EXPECTED,'missing','BLOCKED','BROWSER_UNAVAILABLE'),
    ]:
        output=d/'outputs';output.write_text('')
        env=dict(os.environ,PATH=f'{d}:{os.environ["PATH"]}',GITHUB_OUTPUT=str(output),GITHUB_SHA=EXPECTED,FIXTURE_SHA=observed,BROWSER_FIXTURE=browser)
        r=subprocess.run(['bash','-c',probe],cwd=ROOT,env=env,text=True,capture_output=True,timeout=10)
        assert r.returncode==0, (r.stdout,r.stderr)
        values=dict(line.split('=',1) for line in output.read_text().splitlines())
        assert values['status']==status, values
        assert values['error']==reason, values
        print('PASS',name,values['status'],values['error'])
print('3 workflow scenarios passed; Bash/YAML syntax valid. HTTP/CDP test fixtures, not physical device or real browser.')
