const bodies=Object.freeze({moon:'301',mars:'499',venus:'299',saturn:'699',jupiter:'599',mercury:'199',uranus:'799',neptune:'899',earth:'399',vesta:'2000004'});
export default async function handler(req,res){
 if(req.method!=='GET') return res.status(405).json({error:'Method not allowed'});
 const {provider,body}=req.query||{};
 if(typeof body!=='string'||!Object.hasOwn(bodies,body)||!['images','ephemeris'].includes(provider)) return res.status(400).json({error:'Invalid scientific query'});
 const url=provider==='images'?new URL('https://images-api.nasa.gov/search'):new URL('https://ssd.jpl.nasa.gov/api/horizons.api');
 if(provider==='images'){url.search=new URLSearchParams({q:body,media_type:'image',page_size:'10'}).toString();}
 else {const now=new Date();const next=new Date(now.getTime()+86400000);url.search=new URLSearchParams({format:'json',COMMAND:"'"+bodies[body]+"'",CENTER:"'500@10'",EPHEM_TYPE:"'VECTORS'",START_TIME:now.toISOString().slice(0,10),STOP_TIME:next.toISOString().slice(0,10),STEP_SIZE:"'1 d'"}).toString();}
 try{
 const upstream=await fetch(url,{signal:AbortSignal.timeout(8000),redirect:'error'});
 if(!upstream.ok) throw Error('upstream');
 const raw=await upstream.text();if(raw.length>2000000) throw Error('oversized response');
 const data=JSON.parse(raw);if(data.error) throw Error('upstream');
 const result=provider==='images'?(data.collection?.items||[]).slice(0,10).map(item=>({title:String(item.data?.[0]?.title||'Untitled').slice(0,300),id:item.data?.[0]?.nasa_id||null,rightsStatus:'review-required'})):String(data.result||'').slice(0,30000);
 if(provider==='ephemeris'&&!result.includes('$$SOE')) throw Error('missing ephemeris');
 res.setHeader('Cache-Control','public, s-maxage=300');
 return res.status(200).json({provider,body,source:provider==='images'?'NASA Image and Video Library':'JPL Horizons',simulationOnly:true,result});
 }catch{return res.status(502).json({error:'Scientific data temporarily unavailable'});}
}
