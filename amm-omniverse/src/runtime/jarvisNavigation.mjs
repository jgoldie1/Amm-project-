const routes=Object.freeze({'streetverse':'/streetverse?core=1','soul ascension':'/soul-ascension-games.html','holo lab':'/holo-lab','aniyah studio':'/aniyah-studio','guardian':'/guardian','workstation':'/workstation','omni box':'/omni-box','live center':'/live','asset factory':'/asset-factory'});
export function resolveJarvisNavigation(input){
 if(typeof input!=='string'||input.length>4000)return null;
 const normalized=input.trim().toLowerCase().replace(/^jarvis[,!:]?\s+/,'').replace(/[.!?]+$/,'').trim();
 const match=/^(?:open|launch|go to) (.+)$/.exec(normalized);
 if(!match||!Object.hasOwn(routes,match[1]))return null;
 return {kind:'navigation',route:routes[match[1]],label:match[1],requiresUserActivation:true,executionVerified:false};
}
