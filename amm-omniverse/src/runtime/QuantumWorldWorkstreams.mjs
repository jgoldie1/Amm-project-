import {planParallelWork} from './QuantumSuperpositionPlanner.mjs';
export const WORLD_PROJECTS=Object.freeze([{id:'streetverse',pr:163},{id:'living-world',pr:31},{id:'gameverse',pr:81},{id:'sportverse',pr:169}].map(Object.freeze));
export const XR_REFERENCES=Object.freeze(['https://github.com/immersive-web/webxr-samples','https://github.com/pmndrs/xr','https://github.com/pmndrs/react-three-rapier']);
export function planWorldVerification({maxParallel=3,budgetUnits=30}={}){
 const t=(id,dependsOn=[])=>({id,dependsOn,costUnits:1,priority:0});
 const worlds=WORLD_PROJECTS.map(w=>w.id);
 const tasks=[t('world-source-audit'),t('xr-license-review'),t('shared-input-review',['world-source-audit']),...worlds.map(id=>t(id,['shared-input-review'])),t('xr-capability-review',['xr-license-review','shared-input-review']),t('mobile-acceptance',worlds),t('xr-device-acceptance',['xr-capability-review',...worlds]),t('integrated-world-acceptance',['mobile-acceptance','xr-device-acceptance'])];
 return Object.freeze({...planParallelWork(tasks,{maxParallel,budgetUnits}),liveWorldVerified:false,xrCertified:false,dependencyInstallationAuthorized:false});
}
