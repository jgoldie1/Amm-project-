import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {createHash} from 'node:crypto';
import {compileBusinessWorld,buildBusinessWorldGlb} from '../api/_lib/business-world-builder.js';
const catalog=JSON.parse(readFileSync(new URL('../docs/internal/business-world-catalog.json',import.meta.url),'utf8'));
const [id,output,...extra]=process.argv.slice(2);
if(!id||!output||extra.length)throw Error('Usage: node scripts/export-business-world-glb.mjs BUSINESS_ID NEW_OUTPUT_DIRECTORY');
const entries=id==='all'?catalog.entries:catalog.entries.filter(e=>e.id===id);
if(!entries.length)throw Error('Unknown business');
const prepared=entries.map(entry=>{
 const plan=compileBusinessWorld(entry);
 const bytes=buildBusinessWorldGlb(plan);
 if(bytes.readUInt32LE(0)!==0x46546c67||bytes.readUInt32LE(8)!==bytes.length)throw Error('Invalid GLB');
 return {plan,bytes};
});
const dir=resolve(output);
mkdirSync(dir,{recursive:false});
const artifacts=[];
for(const {plan,bytes} of prepared){
 const filename=plan.businessId+'.glb';
 writeFileSync(join(dir,filename),bytes,{flag:'wx'});
 writeFileSync(join(dir,plan.businessId+'.manifest.json'),JSON.stringify(plan,null,2)+'\n',{flag:'wx'});
 artifacts.push({businessId:plan.businessId,filename,bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex'),manifestDigest:plan.digest});
}
writeFileSync(join(dir,'export-report.json'),JSON.stringify({schema:'tryamm.native-glb-export.v1',artifacts,conceptual:true,published:false,requiresRuntimeVerification:true},null,2)+'\n',{flag:'wx'});
console.log(JSON.stringify({exported:artifacts.length,output:dir,published:false}));
