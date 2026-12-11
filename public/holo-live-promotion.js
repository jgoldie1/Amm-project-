'use strict';
const base='/api/holo-live/promotions',statusEl=document.getElementById('promotionStatus'),list=document.getElementById('promotionList'),own=document.getElementById('promotionOwn');
const say=x=>{statusEl.textContent=x;};
async function request(path='',body){
 const token=localStorage.getItem('tryamm_token');
 const response=await fetch(base+path,{headers:{...(token?{Authorization:'Bearer '+token}:{}),...(body?{'Content-Type':'application/json'}:{})},...(body?{method:'POST',body:JSON.stringify(body)}:{})});
 const data=await response.json();if(!response.ok)throw Error(data.error||'Promotion unavailable');return data;
}
function button(label,action){const b=document.createElement('button');b.type='button';b.textContent=label;b.style.minHeight='44px';b.addEventListener('click',async()=>{try{await action();}catch(err){say(err.message);}});return b;}
function card(c){const el=document.createElement('article'),h=document.createElement('h3'),p=document.createElement('p');h.textContent=c.disclosure+' — '+c.businessName+': '+c.headline;p.textContent=c.offer;el.append(h,p);return el;}
async function load(){
 try{const filter=new URLSearchParams(location.search).get('campaignId');const data=await request(filter?'?campaignId='+encodeURIComponent(filter):'');list.replaceChildren();
 for(const c of data.campaigns){const el=card(c);el.append(button('Share offer',async()=>{const url=new URL(location.pathname,location.origin);url.searchParams.set('campaignId',c.id);if(navigator.share)await navigator.share({title:c.headline,text:'Sponsored TRYAMM promotion',url:url.href});else if(navigator.clipboard)await navigator.clipboard.writeText(url.href);else{say(url.href);return;}say('Share or copy requested; posting not verified.');}));list.append(el);}
 say(data.campaigns.length?'Active promotional previews.':'No active promotion found.');}catch(err){say(err.message);}
}
async function manage(){const data=await request('/manage');own.replaceChildren();for(const c of data.campaigns){const el=card(c),p=document.createElement('p');p.textContent=c.status+' | Interest: '+(c.engagement['offer-interest']||0)+' | Share intent: '+(c.engagement['share-intent']||0);el.append(p);if(c.status==='pending'){const label=document.createElement('label'),check=document.createElement('input');check.type='checkbox';label.append(check,document.createTextNode(' I approve the sponsored disclosure.'));el.append(label,button('Approve as host',async()=>{if(!check.checked)throw Error('Accept the disclosure first');await request('/'+encodeURIComponent(c.id)+'/approve',{acceptSponsoredDisclosure:true});await manage();await load();}));}el.append(button('Stop promotion',async()=>{await request('/'+encodeURIComponent(c.id)+'/stop',{});await manage();await load();}));own.append(el);}}
document.getElementById('promotionCreate').addEventListener('submit',async event=>{event.preventDefault();try{const body=Object.fromEntries(new FormData(event.currentTarget));await request('',body);await manage();say('Submitted for LIVE host approval.');}catch(err){say(err.message);}});
document.getElementById('promotionManage').addEventListener('click',()=>{manage().catch(err=>say(err.message));});void load();
