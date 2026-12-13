import {catalog,validateCatalog,estimate} from './numerica-catalog.mjs';
const byId=id=>document.getElementById(id);
const selected=new Set();
const kioskMode=new URLSearchParams(location.search).get('kiosk')==='1';
let idleTimer;
const money=cents=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(cents/100);
function node(tag,text){const el=document.createElement(tag);el.textContent=text;return el}
function render(){
 const filter=byId('category').value;
 const grid=byId('catalog');grid.replaceChildren();
 for(const p of catalog.filter(p=>filter==='all'||p.category===filter)){
  const card=node('article','');
  card.append(node('h3',p.name),node('p',p.description));
  const price=node('p',p.period==='quote'?'Request provider quote':money(p.cents)+(p.period==='month'?' / month':' one-time'));price.className='price';card.append(price);
  const button=node('button',selected.has(p.id)?'Remove from estimate':'Add to estimate');
  button.type='button';button.setAttribute('aria-label',(selected.has(p.id)?'Remove ':'Add ')+p.name+(selected.has(p.id)?' from estimate':' to estimate'));button.setAttribute('aria-pressed',String(selected.has(p.id)));
  button.addEventListener('click',()=>{if(selected.has(p.id))selected.delete(p.id);else selected.add(p.id);render();const next=grid.querySelector('[data-sku="'+p.id+'"]');next?.focus()});
  button.dataset.sku=p.id;card.append(button);grid.append(card);
 }
 const result=estimate(catalog,[...selected]);const list=byId('selected');list.replaceChildren();
 for(const p of result.items)list.append(node('li',p.name+' — '+(p.period==='quote'?'Quote required':money(p.cents)+(p.period==='month'?' / month':' one-time'))));
 byId('once').textContent=money(result.onceCents);byId('monthly').textContent=money(result.monthlyCents);byId('quotes').textContent='Provider quote required: '+result.quoteRequired.length;
 byId('export').disabled=kioskMode||!selected.size;
}
function steps(){return [...byId('steps').querySelectorAll('input:checked')].map(el=>el.value)}
function progress(){byId('progress').textContent=steps().length+' of 5 planning steps selected.'}
function exportDraft(){
 if(kioskMode||!selected.size)return;
 const draft={schema:'numerica-estimate-v1',...estimate(catalog,[...selected]),businessType:byId('business-type').value,planningSteps:steps(),disclaimer:'Proposed prices; taxes, shipping, usage and provider quotes excluded. No account, order or payment.'};
 const url=URL.createObjectURL(new Blob([JSON.stringify(draft,null,2)],{type:'application/json'}));
 const a=document.createElement('a');a.href=url;a.download='numerica-draft-estimate.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);
 byId('message').textContent='Draft estimate download requested. Nothing has been submitted.';
}
validateCatalog(catalog);
for(const category of [...new Set(catalog.map(p=>p.category))].sort()){const opt=node('option',category);opt.value=category;byId('category').append(opt)}
byId('category').addEventListener('change',render);
byId('steps').addEventListener('change',progress);
byId('export').addEventListener('click',exportDraft);
byId('clear').addEventListener('click',()=>{selected.clear();render();byId('message').textContent='Selections cleared.'});
function resetKiosk(message){
 selected.clear();byId('category').value='all';byId('business-type').value='new';
 for(const el of byId('steps').querySelectorAll('input'))el.checked=false;
 byId('message').textContent='';render();progress();
 byId('kiosk-status').textContent=message;
 byId('kiosk-title').focus();window.scrollTo(0,0);
}
function armIdle(){
 clearTimeout(idleTimer);
 idleTimer=setTimeout(()=>resetKiosk('Previous session cleared. Welcome, next customer.'),120000);
}
if(kioskMode){
 document.body.classList.add('kiosk');
 byId('kiosk-panel').hidden=false;byId('kiosk-link').hidden=true;byId('export').hidden=true;
 byId('finish-session').addEventListener('click',()=>{resetKiosk('Session cleared. Welcome, next customer.');armIdle()});
 for(const event of ['pointerdown','keydown','change'])document.addEventListener(event,armIdle,{passive:true});
 armIdle();
}
render();progress();byId('loading').textContent=catalog.length+' proposed products and services.';
