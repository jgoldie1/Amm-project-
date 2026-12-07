(function(){
  'use strict';
  const el=id=>document.getElementById(id), status=s=>{el('status').textContent=s;};
  let call=null,busy=false,mic=false,cam=false;
  const tiles=new Map();
  function controls(){
    el('start').disabled=el('join').disabled=busy||!!call;
    el('end').disabled=!call;
    el('mic').disabled=el('cam').disabled=busy||!call;
    el('copy').disabled=busy||!call||!el('invite').value;
    el('consent').disabled=busy||!!call;
    el('invite').readOnly=busy||!!call;
  }
  function clear(){
    for(const v of tiles.values()){v.srcObject=null;v.remove();}
    tiles.clear();el('local').srcObject=null;
  }
  function end(){
    const current=call;call=null;busy=false;
    current?.stop();clear();mic=cam=false;
    el('mic').textContent='Mute mic';el('cam').textContent='Disable camera';
    el('invite').value='';controls();
  }
  async function begin(join){
    if(busy||call)return;
    if(!el('consent').checked){status('Camera and microphone consent is required.');return;}
    const token=localStorage.getItem('tryamm_token');
    if(!token){status('Sign in to TRYAMM before starting a call.');return;}
    const invite=join?el('invite').value.trim():null;
    if(join&&!/^[a-f0-9]{48}$/.test(invite)){status('Enter a valid invitation code.');return;}
    busy=true;controls();
    let current;
    try{
      current=window.createHoloCall({token,onLocal:s=>{el('local').srcObject=s;},onRemote:(id,s)=>{
        if(!tiles.has(id)){const v=document.createElement('video');v.autoplay=true;v.playsInline=true;v.controls=true;v.setAttribute('aria-label','Remote caller');el('videos').append(v);tiles.set(id,v);}
        const v=tiles.get(id);v.srcObject=s;v.play().catch(()=>status('Tap remote video to enable playback.'));
      },onRemove:id=>{const v=tiles.get(id);if(v){v.srcObject=null;v.remove();tiles.delete(id);}},onStatus:s=>{status(s);if(s==='ended'&&call===current){call=null;busy=false;clear();controls();}}});
      call=current;controls();
      const result=await current.begin({consent:true,audio:true,invite});
      if(call!==current)return;
      if(result.roomId)el('invite').value=result.roomId;
      status('Room ready. Media connection depends on network and remote participants.');
    }catch(e){if(!current||call===current){end();status(e.message||'Call unavailable');}}
    finally{busy=false;controls();}
  }
  el('start').onclick=()=>begin(false);el('join').onclick=()=>begin(true);el('end').onclick=end;
  el('mic').onclick=()=>{if(call){mic=!mic;call.mute('audio',mic);el('mic').textContent=mic?'Unmute mic':'Mute mic';}};
  el('cam').onclick=()=>{if(call){cam=!cam;call.mute('video',cam);el('cam').textContent=cam?'Enable camera':'Disable camera';}};
  el('copy').onclick=async()=>{try{await navigator.clipboard.writeText(el('invite').value);status('Invitation copied. Share only with intended callers.');}catch{status('Select and copy the invitation manually.');}};
  window.addEventListener('pagehide',end);controls();
})();
