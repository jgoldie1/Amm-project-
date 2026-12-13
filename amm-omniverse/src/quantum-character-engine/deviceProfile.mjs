// Capability-based preview policy; no device-brand assumptions or GPU fingerprinting.
export function characterDeviceProfile({webgl=true,saveData=false,reducedMotion=false,devicePixelRatio=1,frameTimeMs=null}={}){
 const dpr=Number.isFinite(devicePixelRatio)?Math.max(1,devicePixelRatio):1
 if(!webgl)return {mode:'text',pixelRatio:1,npcBudget:0,shadows:false,autoplay:false}
 const slow=Number.isFinite(frameTimeMs)&&frameTimeMs>33.3
 const lite=saveData||slow||reducedMotion
 return {mode:lite?'lite':'balanced',pixelRatio:Math.min(dpr,lite?1:1.5),npcBudget:lite?1:3,shadows:!lite,autoplay:!reducedMotion&&!saveData}
}
