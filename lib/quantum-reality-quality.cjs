'use strict';
// Pure quality policy; measured frame time must come from renderer telemetry.
const tiers=Object.freeze(['low','balanced','high','ultra']);
function selectQuality({current,cap,frameMs,targetMs=33.33,stableFrames=0}){
  const i=tiers.indexOf(current),max=tiers.indexOf(cap);
  if(i<0||max<0||!Number.isFinite(frameMs)||frameMs<=0||!Number.isFinite(targetMs)||targetMs<=0||!Number.isSafeInteger(stableFrames)||stableFrames<0) throw new TypeError('Invalid quality telemetry');
  if(i>max)return tiers[max];
  if(frameMs>targetMs*1.2)return tiers[Math.max(0,i-1)];
  if(frameMs<targetMs*.7&&stableFrames>=120)return tiers[Math.min(max,i+1)];
  return current;
}
module.exports={selectQuality};
