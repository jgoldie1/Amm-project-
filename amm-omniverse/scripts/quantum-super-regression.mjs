import {readFileSync,mkdirSync,writeFileSync,existsSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {resolve} from 'node:path';
import {createHash} from 'node:crypto';
const root=resolve(import.meta.dirname,'..');
const output=resolve(root,'super-regression-evidence');
mkdirSync(output,{recursive:true});
const pkg=JSON.parse(readFileSync(resolve(root,'package.json'),'utf8'));
const raw=pkg.scripts.smoke.split(' && ');
const additional=['quantum-animation-recovery','quantum-rp-animation-factory','soul-ascension-dance-factory','soul-ascension-game-show','soul-ascension-arena','soul-ascension-studio-director','soul-ascension-studio-os','holo-studio-production-core','quantum-guardian-core','jarvis-navigation','holohuman-academy-business','holo-human-personality','holo-human-embodiment','holohuman-reality-holocalls'].map(name=>'node --test tests/'+name+'.test.mjs');
const commands=[...new Set([...raw,...additional])];
const records=[];
const allowed=/^node (?:--test )?(?:tests|test)\/[a-zA-Z0-9_.-]+\.mjs(?: (?:tests|test)\/[a-zA-Z0-9_.-]+\.mjs)*$/;
function exportReport(){
 const passed=records.filter(r=>r.status==='pass').length;
 const report={schema:1,commit:process.env.GITHUB_SHA||null,scope:'registered source-level smoke and unit test commands',target:commands.length,passed,failed:records.filter(r=>r.status==='fail').length,blocked:records.filter(r=>r.status==='blocked').length,notRun:commands.length-records.length,fullPlatformCertified:false,productionTransactionsAuthorized:false,records};
 writeFileSync(resolve(output,'report.json'),JSON.stringify(report,null,2));
 const cell=v=>'"'+String(v).replaceAll('"','""')+'"';
 writeFileSync(resolve(output,'report.csv'),'number,command,status,durationMs,reason\n'+records.map(r=>[r.number,r.command,r.status,r.durationMs,r.reason||''].map(cell).join(',')).join('\n')+'\n');
}
exportReport();
for(const command of commands){
 const number=records.length+1,start=Date.now();
 if(!allowed.test(command)){records.push({number,command,status:'blocked',durationMs:0,reason:'unapproved command syntax'});exportReport();continue;}
 const args=command.split(' ').slice(1);
 if(args.filter(a=>a!=='--test').some(a=>!existsSync(resolve(root,a)))){records.push({number,command,status:'blocked',durationMs:0,reason:'missing test file'});exportReport();continue;}
 // Minimal environment: never inherit payment, deployment or database credentials.
 const env={PATH:process.env.PATH,HOME:process.env.HOME,CI:'true',NODE_ENV:'test',TRYAMM_TEST_MODE:'isolated'};
 const result=spawnSync(process.execPath,args,{cwd:root,env,encoding:'utf8',timeout:60000,maxBuffer:4*1024*1024});
 const status=result.status===0&&!result.error?'pass':'fail';
 const log=String(result.stdout||'')+'\n'+String(result.stderr||'');
 // Keep only digest and exit metadata; raw output may contain sensitive values.
 records.push({number,command,status,durationMs:Date.now()-start,exitCode:result.status,logSha256:createHash('sha256').update(log).digest('hex'),reason:result.error?.code||result.signal||undefined});
 console.log(number+'/'+commands.length,status,command);exportReport();
}
if(records.some(r=>r.status!=='pass'))process.exitCode=1;
