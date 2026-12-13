// Planning only; no rendering, rights verification or publication.
export function planEpisode({episodeId,scenes}) {
 const validId=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(x);
 if(!validId(episodeId)||!Array.isArray(scenes)||scenes.length<1||scenes.length>100)throw new RangeError('Invalid episode');
 const seen=new Set();let durationMs=0;
 const timeline=Array.from(scenes,s=>{if(!s||!validId(s.id)||seen.has(s.id)||!Number.isSafeInteger(s.durationMs)||s.durationMs<1||s.durationMs>600000)throw new RangeError('Invalid scene');seen.add(s.id);const startMs=durationMs;durationMs+=s.durationMs;return Object.freeze({id:s.id,startMs,endMs:durationMs});});
 return Object.freeze({episodeId,durationMs,timeline:Object.freeze(timeline),renderApproved:false,publishApproved:false});
}
