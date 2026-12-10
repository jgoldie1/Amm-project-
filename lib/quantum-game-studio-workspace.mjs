import {quoteGameStudio} from './quantum-game-studio-catalog.mjs';
import {planGame} from './quantum-universal-game-director.mjs';
export function previewStudioWorkspace({tier,projects}={}){
 const quote=quoteGameStudio(tier);
 if(!Array.isArray(projects)||projects.length<1||projects.length>quote.projectLimit)throw new Error('Project limit exceeded or invalid projects');
 const plans=projects.map(p=>planGame(p));
 if(new Set(plans.map(p=>p.gameId)).size!==plans.length)throw new Error('Duplicate project');
 return {tier:quote.id,projectLimit:quote.projectLimit,plans,previewOnly:true,identityVerified:false,entitlementGranted:false,persisted:false,executionApproved:false,publishApproved:false};
}
