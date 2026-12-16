// CrossVerse social routing foundation. Pure local functions; no remote fetch or authorization.
const hosts=Object.freeze({tiktok:['www.tiktok.com','tiktok.com'],instagram:['www.instagram.com','instagram.com'],youtube:['www.youtube.com','youtube.com','youtu.be'],facebook:['www.facebook.com','facebook.com'],discord:['discord.com','discord.gg'],twitch:['www.twitch.tv','twitch.tv'],linkedin:['www.linkedin.com','linkedin.com'],x:['x.com','www.x.com'],threads:['www.threads.net','threads.net','www.threads.com','threads.com'],bluesky:['bsky.app'],clapper:['clapperapp.com','www.clapperapp.com'],bigo:['www.bigo.tv','bigo.tv']});
export const WORLDS=Object.freeze(['streetverse','musicverse','beautyverse','faithverse','omnilive','omnicare360','techverse','sportsverse','marketplace']);
export const SOCIAL_PLATFORMS=Object.freeze(Object.keys(hosts));
export function normalizeSocialLink(platform,raw){
 if(!Object.hasOwn(hosts,platform)||typeof raw!=='string'||raw.length>2048)throw Error('Unsupported social link');
 const u=new URL(raw);if(u.protocol!=='https:'||u.username||u.password||u.port||!hosts[platform].includes(u.hostname))throw Error('Unapproved social destination');
 u.hash='';for(const k of [...u.searchParams.keys()])if(k.startsWith('utm_')||['fbclid','igshid','si'].includes(k))u.searchParams.delete(k);
 return u.href;
}
export function prepareTimelineItem({platform,url,worlds,creatorId,caption='',consent=false,moderationApproved=false}={}){
 if(typeof creatorId!=='string'||!creatorId.trim()||creatorId.length>128||typeof caption!=='string'||caption.length>1000||!Array.isArray(worlds)||!worlds.length||worlds.some(w=>!WORLDS.includes(w)))throw Error('Invalid timeline item');
 return Object.freeze({platform,url:normalizeSocialLink(platform,url),creatorId,caption,worlds:Object.freeze([...new Set(worlds)]),presentation:'external-link',reviewReady:consent===true&&moderationApproved===true,identityVerified:false,publicationAuthorized:false,externalEngagement:null,payoutAuthorized:false});
}
export function filterTimeline(items,world){if(!WORLDS.includes(world)||!Array.isArray(items))throw Error('Invalid timeline');return items.filter(x=>x&&Array.isArray(x.worlds)&&x.worlds.includes(world)&&x.reviewReady===true);}
