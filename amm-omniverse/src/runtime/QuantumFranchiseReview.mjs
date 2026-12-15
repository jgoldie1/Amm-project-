import {planStoryProduction,STORY_PROJECTS} from './QuantumStoryWorkstreams.mjs';
import {reviewEntertainmentRelease} from './QuantumEntertainmentRouting.mjs';
// Draft cross-media release review. No publishing, game construction, or payment authority.
export function reviewFranchise({project,title,formats=['film','game','soundtrack'],channels=['holostudios','holostreaming','all-american-records'],reviewed={},budgetUnits=30,maxParallel=3}={}){
 if(!STORY_PROJECTS.includes(project))throw Error('Unknown project');
 const production=planStoryProduction({projects:[project],formats,budgetUnits,maxParallel});
 const distribution=reviewEntertainmentRelease({title,channels,reviewed});
 const required=['story-rights','asset-provenance','adaptation-rights','age-rating-review','accessibility-review'];
 const missing=required.filter(k=>!Object.hasOwn(reviewed,k)||reviewed[k]!==true);
 return Object.freeze({project,production,distribution,missing:Object.freeze(missing),status:missing.length||distribution.missing.length?'review-required':production.deferred.length?'planning-deferred':'independent-approval-required',rightsVerified:false,productionComplete:false,gamePlayableVerified:false,publishAuthorized:false,paymentAuthorized:false});
}
