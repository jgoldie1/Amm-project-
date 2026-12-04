const providers = {
  research: q => ['https://api.crossref.org/works?rows=10&query='+encodeURIComponent(q),d=>d.message?.items?.filter(x=>typeof x.DOI==='string').map(x=>({title:x.title?.[0],url:'https://doi.org/'+encodeURI(x.DOI)}))],
  history: q => ['https://archive.org/wayback/available?url='+encodeURIComponent(q),d=>{const c=d.archived_snapshots?.closest;return c?.available&&typeof c.timestamp==='string'&&/^\d{14}$/.test(c.timestamp)&&typeof c.url==='string'?[{title:'Archived capture '+c.timestamp,url:verifiedCapture(c.url,c.timestamp),source:'Internet Archive',timestamp:c.timestamp}]:[]}],
  commons: q => ['https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrlimit=10&format=json&gsrsearch='+encodeURIComponent(q),d=>Object.values(d.query?.pages??{}).filter(x=>Number.isInteger(x.pageid)).map(x=>({title:x.title,url:'https://commons.wikimedia.org/?curid='+x.pageid}))],
  heritage: q => ['https://www.ebi.ac.uk/europepmc/webservices/rest/search?format=json&pageSize=10&query='+encodeURIComponent(q),d=>d.resultList?.result?.filter(x=>x.source&&x.id).map(x=>({title:x.title,url:'https://europepmc.org/article/'+encodeURIComponent(x.source)+'/'+encodeURIComponent(x.id),creator:x.authorString}))],
  radio: q => ['https://de1.api.radio-browser.info/json/stations/search?hidebroken=true&limit=10&name='+encodeURIComponent(q),d=>Array.isArray(d)?d.map(x=>({title:x.name,url:x.homepage,source:x.country})):null],
  books: q => ['https://openlibrary.org/search.json?limit=10&fields=key,title,author_name&q='+encodeURIComponent(q),d=>d.docs?.filter(x=>typeof x.key==='string'&&x.key.startsWith('/works/')).map(x=>({title:x.title,url:'https://openlibrary.org'+x.key,creator:x.author_name?.join(', ')}))],
  news: q => ['https://api.gdeltproject.org/api/v2/doc/doc?mode=ArtList&format=json&maxrecords=10&timespan=7d&query='+encodeURIComponent(q),d=>d.articles?.map(x=>({title:x.title,url:x.url,source:x.domain}))],
  audio: q => ['https://api.openverse.org/v1/audio/?page_size=10&mature=false&q='+encodeURIComponent(q),d=>d.results?.map(x=>({title:x.title,url:x.foreign_landing_url,license:x.license,creator:x.creator}))],
  library: q => ['https://www.loc.gov/film-and-videos/?fo=json&c=10&q='+encodeURIComponent(q), d=>d.results?.map(x=>({title:x.title,url:typeof x.id==='string'?x.id.replace(/^http:\/\/www\.loc\.gov\//,'https://www.loc.gov/'):x.id}))],
  archive: q => ['https://archive.org/advancedsearch.php?output=json&rows=10&fl[]=identifier&fl[]=title&q='+encodeURIComponent('mediatype:movies AND title:"'+q.replace(/["\\]/g,'')+'"'),d=>d.response?.docs?.map(x=>({title:x.title,url:'https://archive.org/details/'+encodeURIComponent(x.identifier)}))],
  science: q => ['https://images-api.nasa.gov/search?media_type=video&page_size=10&q='+encodeURIComponent(q),d=>d.collection?.items?.map(x=>({title:x.data?.[0]?.title,url:'https://images.nasa.gov/details/'+encodeURIComponent(x.data?.[0]?.nasa_id||'')}))]
};
function verifiedCapture(value,timestamp){
  try{
    const u=new URL(value);
    if(!['http:','https:'].includes(u.protocol)||u.hostname!=='web.archive.org'||u.port||u.username||u.password||!u.pathname.startsWith('/web/'+timestamp+'/'))return '';
    u.protocol='https:';
    return u.href;
  }catch{return '';}
}
function safeLink(value){
  if(typeof value!=='string') return false;
  try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password;}catch{return false;}
}
async function boundedJson(response){
  const reader=response.body?.getReader();
  if(!reader) throw Error('missing response stream');
  const decoder=new TextDecoder();let size=0;let raw='';
  try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>2000000){await reader.cancel();throw Error('oversized response');}raw+=decoder.decode(value,{stream:true});}raw+=decoder.decode();return JSON.parse(raw);}finally{reader.releaseLock();}
}
export default async function handler(req,res){
  res.setHeader('Cache-Control','no-store');
  if(req.method!=='GET') return res.status(405).json({error:'GET required'});
  const {provider='library',q='history'}=req.query||{};
  if(typeof provider!=='string'||!Object.hasOwn(providers,provider)||typeof q!=='string'||!q.trim()||q.length>100) return res.status(400).json({error:'Invalid provider or query'});
  try{
    const [url,parse]=providers[provider](q.trim());
    const response=await fetch(url,{signal:AbortSignal.timeout(8000),redirect:'error',headers:{Accept:'application/json','User-Agent':'TRYAMM-MediaDiscovery/1.0'}});
    if(!response.ok) throw Error('upstream');
    const length=response.headers?.get('content-length');
    if(length&&Number(length)>2000000) throw Error('oversized response');
    const rows=parse(await boundedJson(response));
    if(!Array.isArray(rows)) throw Error('invalid response');
    const items=rows.filter(x=>typeof x.title==='string'&&safeLink(x.url)).slice(0,10).map(x=>({...x,rightsStatus:'review-required',broadcastAllowed:false}));
    res.setHeader('Cache-Control','private, no-store');
    return res.status(200).json({provider,items,mode:'discovery-only'});
  }catch{return res.status(502).json({error:'Media provider unavailable'});}
}
