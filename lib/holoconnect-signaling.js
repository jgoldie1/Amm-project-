'use strict';
const crypto = require('node:crypto');
// Isolated three-person mesh signalling pilot; no media recording or persistence.
function registerHoloConnect(io, { authenticate }) {
  const ns = io.of('/holoconnect');
  const rooms = new Map();
  ns.use((socket, next) => {
    const user = authenticate(socket);
    if (!user) return next(new Error('unauthorized'));
    socket.data.userId = user.id;
    next();
  });
  ns.on('connection', socket => {
    let roomId;
    let windowStart = Date.now(), count = 0;
    const reply = (ack, result) => { if (typeof ack === 'function') ack(result); };
    function leave() {
      const room = rooms.get(roomId);
      if (room) {
        room.delete(socket.id);
        for (const peer of room) ns.to(peer).emit('holo:peer-left',{peerId:socket.id});
        if (!room.size) rooms.delete(roomId);
      }
      roomId = undefined;
    }
    socket.on('holo:create', ack => {
      leave();
      roomId = crypto.randomBytes(24).toString('hex');
      rooms.set(roomId, new Set([socket.id]));
      reply(ack, { ok: true, roomId });
    });
    socket.on('holo:join', (invite, ack) => {
      if (typeof invite !== 'string' || !/^[a-f0-9]{48}$/.test(invite)) return reply(ack, {ok:false});
      const room = rooms.get(invite);
      if (!room || room.size >= 3 || room.has(socket.id)) return reply(ack, {ok:false});
      leave();
      roomId = invite;
      const peers = [...room];
      room.add(socket.id);
      reply(ack, {ok:true, peers});
      for (const peer of peers) ns.to(peer).emit('holo:peer-ready',{peerId:socket.id});
    });
    socket.on('holo:signal', (data, ack) => {
      if (Date.now() - windowStart > 10000) { windowStart = Date.now(); count = 0; }
      const room = rooms.get(roomId);
      if (++count > 120 || !room || room.size < 2 || !data || typeof data !== 'object') return reply(ack,{ok:false});
      const {type, payload, to} = data;
      if (typeof to !== 'string' || to === socket.id || !room.has(to)) return reply(ack,{ok:false});
      if (!['offer','answer','ice'].includes(type) || !payload || typeof payload !== 'object') return reply(ack,{ok:false});
      if (Buffer.byteLength(JSON.stringify(payload)) > 65536) return reply(ack,{ok:false});
      if (type !== 'ice' && (payload.type !== type || typeof payload.sdp !== 'string')) return reply(ack,{ok:false});
      if (type === 'ice' && typeof payload.candidate !== 'string') return reply(ack,{ok:false});
      ns.to(to).emit('holo:signal',{type,payload,from:socket.id});
      reply(ack,{ok:true});
    });
    socket.on('holo:leave', leave);
    socket.on('disconnect', leave);
  });
  return ns;
}
module.exports = { registerHoloConnect };
