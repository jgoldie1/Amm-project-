import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const cwd=fileURLToPath(new URL('../',import.meta.url));
const suites=['test/radio-commercial-workflow.test.mjs','test/scout-employment-planner.test.mjs','test/middleverse-radio-guardian.test.mjs','amm-omniverse/amm-backend/tests/middlewear-security-gateway.test.js','test/holo-ad-funding-smoke.js'];
const r=spawnSync(process.execPath,['--test',...suites],{cwd,stdio:'inherit',timeout:120000});
if(r.error||r.signal||r.status!==0){console.error('SUPER VQUANTUM RADIO: FAILED OR INCOMPLETE');process.exitCode=1}else{console.log('SUPER VQUANTUM RADIO: LOCAL SOFTWARE CONTRACTS PASSED; production security, actual media and funding not certified');}
