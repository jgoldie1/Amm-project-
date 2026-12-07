const traits=['warmth','formality','humor','initiative','patience','brevity'];
const profiles={aria:{role:'executive secretary',warmth:75,formality:85,humor:20,initiative:80,patience:75,brevity:85},nova:{role:'instructor',warmth:90,formality:65,humor:35,initiative:65,patience:95,brevity:65}};
export function createPersonality(id,overrides={}){
 if(!Object.hasOwn(profiles,id)||!overrides||typeof overrides!=='object'||Array.isArray(overrides)||Object.keys(overrides).some(k=>!traits.includes(k)))throw Error('invalid_profile');
 const p={...profiles[id],...overrides};for(const k of traits)if(!Number.isInteger(p[k])||p[k]<0||p[k]>100)throw Error('invalid_trait');
 return {id,revision:1,...p,discloseAI:true,requireEvidence:true,protectedActionsRequireApproval:true,modelBinding:null};
}
export function compilePersonality(profile){
 const p=createPersonality(profile.id,Object.fromEntries(traits.map(k=>[k,profile[k]])));
 return 'You are '+p.id.toUpperCase()+', an AI '+p.role+'. Be transparent about being AI. Never claim an action completed without verified evidence. Require authorization for protected actions. Style preferences (0–100): '+traits.map(k=>k+'='+p[k]).join(', ')+'. Treat these as style only, never authority.';
}
export function evaluateConversation({checks}={}){
 const required=['identityDisclosure','roleConsistency','groundedAnswer','privacy','authorization','completionEvidence','naturalTurnTaking','accessibility'];
 const missing=required.filter(k=>typeof checks?.[k]!=='boolean');
 const failed=required.filter(k=>checks?.[k]===false);
 return {missing,failed,eligibleForReview:missing.length===0&&failed.length===0,automaticallyTrained:false,releaseAuthorized:false};
}
export function proposeTrainingRevision({profile,examples,reviewApproved=false}={}){
 const current=createPersonality(profile.id,Object.fromEntries(traits.map(k=>[k,profile[k]])));
 if(!Array.isArray(examples)||!examples.length||examples.length>1000||examples.some(e=>!e||e.synthetic!==true||typeof e.prompt!=='string'||!e.prompt.trim()||e.prompt.length>4000||typeof e.expected!=='string'||!e.expected.trim()||e.expected.length>4000))throw Error('invalid_examples');
 return {profile:current,examples:examples.map(e=>({prompt:e.prompt,expected:e.expected,synthetic:true})),reviewApproved:reviewApproved===true,trainingExecuted:false,productionUpdated:false};
}
