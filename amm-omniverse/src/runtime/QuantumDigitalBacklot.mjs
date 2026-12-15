import {planParallelWork} from './QuantumSuperpositionPlanner.mjs';
export const ASSET_SOURCES=Object.freeze([951,765,745,650]);
export const ASSET_KINDS=Object.freeze(['character','building','vehicle','prop','animation','audio','environment']);
export const ASSET_TARGETS=Object.freeze(['streetverse','living-world','gameverse','sportverse','holostudios','xr']);
export function reviewBacklotAsset({id,kind,targets,existingAsset=false,reviewed={},budgetUnits=30,maxParallel=3}={}){
 if(typeof id!=='string'||!/^[a-z0-9-]{1,40}$/.test(id)||!ASSET_KINDS.includes(kind)||!Array.isArray(targets)||!targets.length||targets.some(x=>!ASSET_TARGETS.includes(x))||typeof existingAsset!=='boolean'||!reviewed||typeof reviewed!=='object'||Array.isArray(reviewed))throw Error('Invalid asset review');
 const selected=[...new Set(targets)];
 const required=['source-provenance','license','likeness','format-safety','performance'];
 const missing=required.filter(k=>!Object.hasOwn(reviewed,k)||reviewed[k]!==true);
 const t=(id,dependsOn=[])=>({id,dependsOn,costUnits:1,priority:0});
 const tasks=[t('asset-recovery'),t('rights-review',['asset-recovery']),t('format-review',['rights-review']),...selected.map(x=>t('target-'+x,['format-review'])),t('integrated-asset-acceptance',selected.map(x=>'target-'+x))];
 return Object.freeze({id,kind,targets:Object.freeze(selected),missing:Object.freeze(missing),recommendedPath:existingAsset?'inspect-existing-asset':'recover-or-native-prototype',plan:planParallelWork(tasks,{budgetUnits,maxParallel}),rightsVerified:false,assetMounted:false,paidGenerationAuthorized:false,publicationAuthorized:false});
}
