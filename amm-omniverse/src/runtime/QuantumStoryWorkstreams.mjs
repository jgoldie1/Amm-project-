import {planParallelWork} from './QuantumSuperpositionPlanner.mjs';
export const STORY_PROJECTS=Object.freeze(['sunra-star','last-green-dragon','house-of-ellington','meet-the-stubbs','numerica','pandemic-simulation','world-war-ii','yellow-raincoat-killer','back-to-mars-1886','soul-ascension','daytime-game-show']);
export const MEDIA_FORMATS=Object.freeze(['film','series','game','interactive-story','soundtrack','xr','trailer']);
export function planStoryProduction({projects=STORY_PROJECTS,formats=['film','game'],budgetUnits=30,maxParallel=3}={}){
 if(!Array.isArray(projects)||!projects.length||projects.some(p=>!STORY_PROJECTS.includes(p))||!Array.isArray(formats)||!formats.length||formats.some(f=>!MEDIA_FORMATS.includes(f)))throw Error('Invalid production selection');
 const ids=[...new Set(projects)],types=[...new Set(formats)];
 if(ids.length*types.length+ids.length+1>100)throw Error('Select a smaller production batch');
 const task=(id,dependsOn=[])=>({id,dependsOn,costUnits:1,priority:0});
 const tasks=[task('shared-media-audit')];
 for(const p of ids){tasks.push(task('rights-'+p,['shared-media-audit']));for(const f of types)tasks.push(task(p+'-'+f,['rights-'+p]));}
 return Object.freeze({...planParallelWork(tasks,{budgetUnits,maxParallel}),projects:Object.freeze(ids),formats:Object.freeze(types),rightsVerified:false,assetsRecovered:false,productionAuthorized:false,publicationAuthorized:false});
}
