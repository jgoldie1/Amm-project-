import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,mkdirSync,copyFileSync,writeFileSync,readFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {spawnSync} from 'node:child_process'
const script=new URL('../scripts/android-build-with-retry.sh',import.meta.url)
function simulate(mode){
 const dir=mkdtempSync(join(tmpdir(),'tryamm-gradle-'))
 try{
  for(const part of ['scripts','android','bin'])mkdirSync(join(dir,part))
  copyFileSync(script,join(dir,'scripts','android-build-with-retry.sh'))
  writeFileSync(join(dir,'bin','sleep'),'#!/bin/sh\nexit 0\n',{mode:0o755})
  writeFileSync(join(dir,'android','gradlew'),`#!/bin/sh
n=0
[ ! -f attempts ] || n=$(cat attempts)
n=$((n+1)); echo "$n" > attempts
case "$MODE" in
 success) exit 0;;
 transient) [ "$n" -gt 1 ] && exit 0;;
 compile) echo 'Compilation failed'; exit 2;;
esac
echo 'Received status code 429 from server'; exit 1
`,{mode:0o755})
  const result=spawnSync('bash',[join(dir,'scripts','android-build-with-retry.sh'),'assembleDebug','bundleRelease'],{env:{...process.env,MODE:mode,PATH:join(dir,'bin')+':'+process.env.PATH},encoding:'utf8',timeout:10000})
  assert.ifError(result.error)
  return {status:result.status,attempts:Number(readFileSync(join(dir,'android','attempts'),'utf8'))}
 }finally{rmSync(dir,{recursive:true,force:true})}
}
for(const [mode,status,attempts] of [['success',0,1],['transient',0,2],['persistent',1,3],['compile',1,1]])test(mode,()=>assert.deepEqual(simulate(mode),{status,attempts}))
