import {spawnSync} from 'node:child_process';import {fileURLToPath} from 'node:url';
const cwd=fileURLToPath(new URL('../',import.meta.url));
for(const args of [['--test','test/enterprise-treasury-guardian.test.mjs','test/holo-ad-funding-smoke.js'],['scripts/super-vquantum-radio-regression.mjs']]){
 const r=spawnSync(process.execPath,args,{cwd,stdio:'inherit',timeout:180000});
 if(r.error||r.signal||r.status!==0){console.error('SUPER VQUANTUM FINANCIAL: FAILED OR INCOMPLETE');process.exit(1)}
}
console.log('SUPER VQUANTUM FINANCIAL: local contracts passed; no settlement or production certification');
