// Pure preflight check; evidence authenticity must be verified by the caller.
export const requiredChecks=Object.freeze(['assets','rigging','collision','navigation','vehicle','npc','mission','saveReload','accessibility','performance','provenance','buttonRegression','rollback']);
export function districtReleaseGate({revision,evidence}) {
 if(typeof revision!=='string'||!/^[a-f0-9]{40}$/.test(revision)||!Array.isArray(evidence)||evidence.length>1000) throw new RangeError('Invalid evidence input');
 const missing=requiredChecks.filter(check=>{const matches=evidence.filter(e=>e?.check===check);return matches.length!==1||matches[0].revision!==revision||matches[0].passed!==true;});
 return Object.freeze({revision,readyForHumanReview:missing.length===0,missing:Object.freeze(missing),publish:false});
}
