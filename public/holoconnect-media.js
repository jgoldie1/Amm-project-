/* HoloConnect browser pilot. Requires authenticated Socket.IO and HoloCapture. */
(function(root){
  'use strict';
  function createHoloCall({token,iceServers=[],onLocal=()=>{},onRemote=()=>{},onRemove=()=>{},onStatus=()=>{}}){
    if(!token || !root.io || !root.RTCPeerConnection || !root.createHoloCapture) throw new Error('Authenticated WebRTC browser required');
    const capture=root.createHoloCapture();
    const socket=root.io('/holoconnect',{auth:{token},autoConnect:false,reconnection:false});
    const peers=new Map();
    let stream=null, active=false, starting=false, generation=0, cancelConnect=null;
    function request(event,...args){
      return new Promise((resolve,reject)=>socket.timeout(10000).emit(event,...args,(err,result)=>{
        if(err || !result?.ok) reject(new Error('Call request failed: '+event));else resolve(result);
      }));
    }
    function remove(id){
      const state=peers.get(id);
      if(!state)return;
      peers.delete(id);state.pc.close();onRemove(id);
    }
    function stop(){
      generation+=1;active=false;starting=false;
      if(cancelConnect)cancelConnect(new Error('Call cancelled'));
      for(const id of peers.keys())remove(id);
      socket.disconnect();capture.stop();stream=null;onLocal(null);onStatus('ended');
    }
    function signal(id,type,payload){return request('holo:signal',{to:id,type,payload});}
    function peer(id){
      if(!active || typeof id!=='string' || !id || id===socket.id)throw new Error('Invalid call peer');
      if(peers.has(id))return peers.get(id);
      if(peers.size>=2)throw new Error('Peer limit exceeded');
      const pc=new root.RTCPeerConnection({iceServers});
      const state={pc,pending:[],queue:Promise.resolve(),remote:new root.MediaStream()};
      peers.set(id,state);
      for(const track of stream.getTracks())pc.addTrack(track,stream);
      pc.ontrack=e=>{
        if(!active || peers.get(id)!==state)return;
        if(!state.remote.getTracks().some(t=>t.id===e.track.id))state.remote.addTrack(e.track);
        onRemote(id,state.remote);
      };
      pc.onicecandidate=e=>{if(active && peers.get(id)===state && e.candidate)signal(id,'ice',e.candidate.toJSON()).catch(()=>onStatus('signal-error'));};
      pc.onconnectionstatechange=()=>{if(peers.get(id)===state)onStatus('peer-'+pc.connectionState);};
      return state;
    }
    function enqueue(id,task){
      try{
        const state=peer(id);
        state.queue=state.queue.then(async()=>{if(active && peers.get(id)===state)await task(state);}).catch(()=>{remove(id);onStatus('peer-error');});
      }catch{onStatus('peer-error');}
    }
    socket.on('holo:peer-ready',({peerId})=>enqueue(peerId,async({pc})=>{
      const offer=await pc.createOffer();await pc.setLocalDescription(offer);
      await signal(peerId,'offer',{type:pc.localDescription.type,sdp:pc.localDescription.sdp});
    }));
    socket.on('holo:signal',({from,type,payload})=>enqueue(from,async state=>{
      const {pc,pending}=state;
      if(type==='ice'){if(pc.remoteDescription)await pc.addIceCandidate(payload);else if(pending.length<128)pending.push(payload);return;}
      if(type!=='offer' && type!=='answer')return;
      await pc.setRemoteDescription(payload);
      for(const candidate of pending.splice(0))await pc.addIceCandidate(candidate);
      if(type==='offer'){
        const answer=await pc.createAnswer();await pc.setLocalDescription(answer);
        await signal(from,'answer',{type:pc.localDescription.type,sdp:pc.localDescription.sdp});
      }
    }));
    socket.on('holo:peer-left',({peerId})=>remove(peerId));
    socket.on('disconnect',()=>{if(active)stop();});
    async function begin({consent=false,audio=true,invite=null}={}){
      if(starting || active)throw new Error('Call already active');
      starting=true;
      const attempt=++generation;
      try{
        const acquired=await capture.start({consent,audio});
        if(attempt!==generation){acquired.getTracks().forEach(t=>t.stop());throw new Error('Call cancelled');}
        stream=acquired;
        onLocal(stream);
        await new Promise((resolve,reject)=>{
          const timer=setTimeout(()=>finish(new Error('Connection timed out')),10000);
          function finish(err){clearTimeout(timer);socket.off('connect',ready);socket.off('connect_error',finish);if(cancelConnect===finish)cancelConnect=null;err?reject(err):resolve();}
          cancelConnect=finish;
          function ready(){finish();}
          socket.once('connect',ready);socket.once('connect_error',finish);socket.connect();
        });
        if(attempt!==generation)throw new Error('Call cancelled');
        active=true;
        const result=invite?await request('holo:join',invite):await request('holo:create');
        if(!active||attempt!==generation)throw new Error('Call cancelled');
        starting=false;onStatus('room-ready');return result;
      }catch(e){if(attempt===generation)stop();throw e;}
    }
    function mute(kind,muted){if(!['audio','video'].includes(kind))throw new Error('Invalid media kind');for(const track of stream?.getTracks()||[])if(track.kind===kind)track.enabled=!muted;}
    return Object.freeze({begin,stop,mute});
  }
  root.createHoloCall=createHoloCall;
})(globalThis);
