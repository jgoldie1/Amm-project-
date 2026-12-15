// Local adaptive resolution only. No gameplay, permissions, or network changes.
export function createAdaptiveReality({preferLite=false,devicePixelRatio=1}={}){
 const caps={lite:.85,balanced:1.05,full:1.25};
 const limit=preferLite?0:2;
 const tiers=['lite','balanced','full'];
 const dpr=Number.isFinite(devicePixelRatio)&&devicePixelRatio>0?devicePixelRatio:1;
 let level=limit,last=null,windowStart=null,sum=0,count=0,slow=0,bad=0,good=0,lastShift=null;
 const reset=(now)=>{last=now;windowStart=now;sum=0;count=0;slow=0;bad=0;good=0};
 return {
  get tier(){return tiers[level]},
  get pixelRatio(){return Math.min(dpr,caps[tiers[level]])},
  sample(now,visible=true){
   if(!Number.isFinite(now)||now<0){reset(null);return null}
   if(!visible||last===null||now<=last||now-last>1000){reset(visible?now:null);return null}
   const ms=now-last;last=now;sum+=ms;count++;if(ms>34)slow++;
   if(now-windowStart<2000)return null;
   const mean=sum/count,slowFraction=slow/count;
   const overloaded=mean>24||slowFraction>.2;
   const headroom=mean<17.5&&slowFraction<.03;
   bad=overloaded?bad+1:0;good=headroom?good+1:0;
   windowStart=now;sum=0;count=0;slow=0;
   const elapsed=lastShift===null?Infinity:now-lastShift;
   let next=level;
   if(level>0&&bad>=2&&elapsed>=5000)next--;
   else if(level<limit&&good>=3&&elapsed>=15000)next++;
   if(next===level)return null;
   level=next;lastShift=now;bad=0;good=0;
   return {tier:tiers[level],pixelRatio:Math.min(dpr,caps[tiers[level]]),meanFrameMs:mean,slowFraction};
  }
 }
}
