import {planParallelWork} from './QuantumSuperpositionPlanner.mjs';
// Release planning inventory, not a verified domain catalog or public directory.
export const WEBSITE_WORKSTREAMS=Object.freeze([
 'lateasia','tasha','nikki','pastor-kofi','jacobie-visions','aniyah-studio','isaiah','uncle-raymond','kevon-shot-it','big-al-records','all-american-records','march-lewis-staffing','healthsource-avenue','tryamm-logistics','servants-of-christ','all-american-university','all-american-marketplace','tryamm'
]);
export function planWebsiteVerification({additionalIds=[],budgetUnits=30,maxParallel=3}={}){
 if(!Array.isArray(additionalIds)||additionalIds.length>60||additionalIds.some(id=>typeof id!=='string'||!/^[a-z0-9-]{1,48}$/.test(id)))throw Error('Invalid additional website IDs');
 const ids=[...new Set([...WEBSITE_WORKSTREAMS,...additionalIds])];
 const tasks=[{id:'shared-site-audit',dependsOn:[],costUnits:1,priority:0},...ids.map(id=>({id:'site-'+id,dependsOn:['shared-site-audit'],costUnits:1,priority:0})),{id:'integrated-acceptance',dependsOn:ids.map(id=>'site-'+id),costUnits:1,priority:0}];
 return Object.freeze({...planParallelWork(tasks,{budgetUnits,maxParallel}),inventory:Object.freeze(ids),publicAvailabilityVerified:false,publicationAuthorized:false,privateDataIncluded:false});
}
