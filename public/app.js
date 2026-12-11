'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
let token=localStorage.getItem('tryamm_token')||'',me=null,socket=null,currentRoom=null,localStream=null,isHost=false,breakInterval=null;
const money=c=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format((c||0)/100);
function toast(message){const el=$('#toast');el.textContent=message;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),2600)}
async function api(url,options={}){const res=await fetch(url,{...options,headers:{'Content-Type':'application/json',...(token?{Authorization:`Bearer ${token}`} : {}),...(options.headers||{})}});const data=await res.json().catch(()=>({}));if(!res.ok)throw new Error(data.error||'Request failed');return data}
function openDialog(id){$(id).showModal()} $$('.dialog-close').forEach(b=>b.addEventListener('click',()=>b.closest('dialog').close()));
$$('[data-open]').forEach(b=>b.addEventListener('click',()=>{const mode=b.dataset.open;$('#authMode').value=mode;$('#authTitle').textContent=mode==='login'?'Sign in to TryAMM':'Join TryAMM';$('#authSubmit').textContent=mode==='login'?'Sign in':'Create account';$('#nameLabel').classList.toggle('hidden',mode==='login');openDialog('#authDialog')}));
async function refreshHealth(){try{const h=await api('/api/health');$('#userCount').textContent=h.users;$('#liveCount').textContent=h.rooms}catch{}}
async function refreshMe(){if(!token)return renderAccount();try{const d=await api('/api/me');me=d.user;renderAccount();connectSocket()}catch{token='';localStorage.removeItem('tryamm_token');renderAccount()}}
function renderAccount(){const signed=Boolean(me);$('#dashboard').classList.toggle('hidden',!signed);$('#accountActions').classList.toggle('hidden',signed);if(!signed)return;$('#displayName').textContent=me.displayName;$('#balance').textContent=money(me.balanceCents);$('#accountStatus').textContent=me.isCreator?'Creator tools active':'Activate creator tools to host livestreams, publish music and earn.';$('#creatorButton').classList.toggle('hidden',me.isCreator);$('#goLiveButton').disabled=!me.isCreator&&me.role!=='admin'}
$('#authForm').addEventListener('submit',async e=>{e.preventDefault();const mode=$('#authMode').value;$('#authError').textContent='';try{const d=await api(`/api/auth/${mode}`,{method:'POST',body:JSON.stringify({displayName:$('#authName').value,email:$('#authEmail').value,password:$('#authPassword').value})});token=d.token;me=d.user;localStorage.setItem('tryamm_token',token);$('#authDialog').close();renderAccount();connectSocket();toast(mode==='login'?'Welcome back':'Account created')}catch(err){$('#authError').textContent=err.message}});
$('#logoutButton').addEventListener('click',async()=>{try{await api('/api/auth/logout',{method:'POST'})}catch{}token='';me=null;localStorage.removeItem('tryamm_token');socket?.disconnect();renderAccount();toast('Signed out')});
$('#creatorButton').addEventListener('click',async()=>{try{const d=await api('/api/creator/apply',{method:'POST',body:JSON.stringify({category:'Creator',bio:'TryAMM founding creator'})});me=d.user;renderAccount();toast('Creator tools activated')}catch(e){toast(e.message)}});
$('#goLiveButton').addEventListener('click',()=>openDialog('#liveDialog'));
$('#liveForm').addEventListener('submit',async e=>{e.preventDefault();try{const d=await api('/api/rooms',{method:'POST',body:JSON.stringify({title:$('#liveTitle').value,category:$('#liveCategory').value,audience:$('#liveAudience').value,ticketPriceCents:Math.round(Number($('#ticketPrice').value||0)*100),rulesAccepted:$('#rulesAccepted').checked})});$('#liveDialog').close();await joinRoom(d.room,true)}catch(err){toast(err.message)}});
async function loadRooms(){try{const d=await api('/api/rooms');$('#rooms').innerHTML=d.rooms.length?d.rooms.map(r=>`<article class="room-card"><div class="thumb">◉</div><h3>${escapeHtml(r.title)}</h3><p class="room-meta">${escapeHtml(r.hostName)} • ${r.viewerCount} watching • ${r.ticketPriceCents?money(r.ticketPriceCents):'Free'}${r.hostStatus!=='live'?` • ${escapeHtml(r.hostStatus)}`:''}</p><button data-room="${r.id}">Join live</button></article>`).join(''):'<p class="empty">No rooms are live yet. Be the first creator to start one.</p>';$$('[data-room]').forEach(b=>b.addEventListener('click',()=>joinRoom(d.rooms.find(r=>r.id===b.dataset.room),false)))}catch(e){$('#rooms').innerHTML=`<p class="error">${escapeHtml(e.message)}</p>`}}
$('#refreshRooms').addEventListener('click',loadRooms);
function connectSocket(){if(!token||socket?.connected)return;socket=io({auth:{token}});socket.on('connect_error',()=>toast('Live connection needs sign-in'));socket.on('rooms:changed',loadRooms);socket.on('chat',m=>addMessage(m.from,m.text));socket.on('viewer:count',n=>$('#viewerCount').textContent=`${n} watching`);socket.on('heart',n=>toast(`❤️ ${n} hearts`));socket.on('gift',g=>{addMessage('TryAMM',`${g.from} sent ${g.gift} (${money(g.amountCents)})`);toast(`Gift sent: ${g.gift}`)});socket.on('room:status',showRoomStatus);socket.on('room:ended',()=>{toast('This live ended');leaveRoom()})}
async function joinRoom(room,host){if(!me){openDialog('#authDialog');return}currentRoom=room;isHost=host;void showLiveSponsorPreview(room.id);$('#live').classList.add('hidden');$('#roomView').classList.remove('hidden');$('#roomTitle').textContent=room.title;$('#chatMessages').innerHTML='';$('#hostBreakControls').classList.toggle('hidden',!host);socket?.emit('room:join',{roomId:room.id});showRoomStatus({status:room.hostStatus||'live',breakEndsAt:room.breakEndsAt});if(host){try{localStream=await navigator.mediaDevices.getUserMedia({video:true,audio:true});$('#localVideo').srcObject=localStream;$('#videoEmpty').classList.add('hidden')}catch{toast('Camera unavailable; room remains live with chat')}}location.hash='roomView'}
function leaveRoom(){document.getElementById('holoLiveSponsorPreview')?.remove();clearInterval(breakInterval);localStream?.getTracks().forEach(t=>t.stop());localStream=null;currentRoom=null;isHost=false;$('#localVideo').srcObject=null;$('#videoEmpty').classList.remove('hidden');$('#roomView').classList.add('hidden');$('#live').classList.remove('hidden');loadRooms()}
$('#leaveRoom').addEventListener('click',leaveRoom);
$('#chatForm').addEventListener('submit',e=>{e.preventDefault();const input=$('#chatInput');if(currentRoom&&input.value.trim()){socket.emit('chat',{roomId:currentRoom.id,message:input.value});input.value=''}});
function addMessage(from,text){const p=document.createElement('p');p.className='message';p.innerHTML=`<strong>${escapeHtml(from)}:</strong> ${escapeHtml(text)}`;$('#chatMessages').append(p);p.scrollIntoView({block:'nearest'})}
$$('[data-gift]').forEach(b=>b.addEventListener('click',async()=>{if(!currentRoom)return;try{await api(`/api/rooms/${currentRoom.id}/gifts`,{method:'POST',body:JSON.stringify({gift:b.dataset.gift})});await refreshMe()}catch(e){toast(e.message)}}));
$$('[data-status]').forEach(b=>b.addEventListener('click',async()=>{if(!currentRoom||!isHost)return;const status=b.dataset.status;try{if(status==='bathroom-break')localStream?.getTracks().forEach(t=>t.enabled=false);if(status==='brb')localStream?.getAudioTracks().forEach(t=>t.enabled=false);if(status==='live')localStream?.getTracks().forEach(t=>t.enabled=true);const d=await api(`/api/rooms/${currentRoom.id}/status`,{method:'POST',body:JSON.stringify({status,seconds:status==='bathroom-break'?600:300})});showRoomStatus(d)}catch(e){toast(e.message)}}));
function showRoomStatus({status='live',breakEndsAt=null}){clearInterval(breakInterval);const overlay=$('#breakOverlay');if(status==='live'){overlay.classList.add('hidden');return}overlay.classList.remove('hidden');$('#breakTitle').textContent=status==='bathroom-break'?'🚻 Bathroom Break':status.replace(/-/g,' ').toUpperCase();const update=()=>{if(!breakEndsAt)return $('#breakTimer').textContent='Host will return shortly.';const seconds=Math.max(0,Math.floor((new Date(breakEndsAt)-Date.now())/1000));$('#breakTimer').textContent=seconds?`Estimated return in ${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,'0')}`:'Host should return shortly.'};update();breakInterval=setInterval(update,1000)}
function escapeHtml(v){return String(v||'').replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]))}
refreshHealth();refreshMe();loadRooms();

async function showLiveSponsorPreview(roomId){
  const old=document.getElementById('holoLiveSponsorPreview');old?.remove();
  const panel=document.createElement('section');panel.id='holoLiveSponsorPreview';panel.setAttribute('aria-label','Sponsored promotions');
  const heading=document.createElement('h3');heading.textContent='Sponsored promotions';panel.append(heading);
  const say=document.createElement('p');say.setAttribute('role','status');panel.append(say);
  const button=(label,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.style.minHeight='44px';b.addEventListener('click',fn);return b;};
  const refresh=async()=>{
    try{
      const data=await api('/api/holo-live/promotions?roomId='+encodeURIComponent(roomId));
      if(currentRoom?.id!==roomId||!panel.isConnected)return;
      for(const child of [...panel.querySelectorAll('article')])child.remove();
      say.textContent=data.campaigns.length?'Offers are promotional previews, not cash rewards.':'No active sponsor offers.';
      for(const c of data.campaigns){
        const card=document.createElement('article'),title=document.createElement('h4'),offer=document.createElement('p');
        title.textContent=c.disclosure+' — '+c.businessName+': '+c.headline;offer.textContent=c.offer;card.append(title,offer);
        const interest=async(type)=>{try{await api('/api/holo-live/promotions/'+encodeURIComponent(c.id)+'/engagement',{method:'POST',body:JSON.stringify({type})});say.textContent='Interest recorded; no purchase or reward verified.';}catch(err){say.textContent=err.message;}};
        card.append(button('Interested',()=>interest('offer-interest')),button('Share promotion',async()=>{
          const url=new URL('/holo-live-promotion.html',location.origin);url.searchParams.set('campaignId',c.id);
          try{if(navigator.share)await navigator.share({title:c.headline,text:'Sponsored TRYAMM promotion',url:url.href});else if(navigator.clipboard)await navigator.clipboard.writeText(url.href);else{say.textContent=url.href;return;}await interest('share-intent');say.textContent='Share or copy requested; publication is not verified.';}catch(err){say.textContent=err.name==='AbortError'?'Share cancelled':'Sharing unavailable';}
        }));panel.append(card);
      }
    }catch{if(panel.isConnected)panel.remove();}
  };
  panel.append(button('Refresh promotions',refresh));document.getElementById('roomView')?.prepend(panel);await refresh();
}
