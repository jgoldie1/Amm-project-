import {compileWorldInstruction} from './streetverse-world-director.mjs';
const genres=new Set(['open-world','racing','sports','adventure','education','simulation','fighting','music','strategy']);
const valid=v=>typeof v==='string'&&/^[A-Za-z0-9_-]{1,80}$/.test(v);
export function planGame({gameId,genre,targets,maxAttempts=3}={}){
 if(!valid(gameId)||!genres.has(genre))throw new Error('Invalid game');
 const plan=compileWorldInstruction({id:gameId,targets,maxAttempts});
 return {...plan,gameId,genre,jobs:plan.jobs.map(job=>({...job,storageScope:gameId})),sharedAssetsRequireLicense:true,tenantIsolationVerified:false};
}
