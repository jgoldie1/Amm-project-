const ids=Object.freeze(['terrain','road','building','character','vehicle','animation','mission','weather','holo','civilization','physics','material','lighting','audio','dialogue','ai-behavior','time-machine','portal','cinematic','accessibility','multiplayer','economy','education','game-logic']);
export function editorCatalog(){return ids.map(id=>({id,status:'PLANNED',executionApproved:false,publishApproved:false}));}
export function planEditorSession({projectId,editors}={}){
 if(typeof projectId!=='string'||!/^[A-Za-z0-9_-]{1,80}$/.test(projectId)||!Array.isArray(editors)||editors.length<1||editors.length>ids.length||new Set(editors).size!==editors.length||editors.some(id=>!ids.includes(id)))throw new Error('Invalid editor session');
 return {projectId,editors:editorCatalog().filter(e=>editors.includes(e.id)),assurance:'SUPER_VQUANTUM',identityVerified:false,persisted:false,executionApproved:false,publishApproved:false};
}
