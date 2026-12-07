'use strict';
const crypto = require('node:crypto');
// Isolated two-person signalling pilot; no media recording or persistence.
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
        for (const peer of room) ns.to(peer).emit('holo:peer-left');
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
      if (!room || room.size !== 1 || room.has(socket.id)) return reply(ack, {ok:false});
      leave();
      roomId = invite;
      const peer = [...room][0];
      room.add(socket.id);
      reply(ack, {ok:true});
      ns.to(peer).emit('holo:peer-ready');
    });
    socket.on('holo:signal', (data, ack) => {
      if (Date.now() - windowStart > 10000) { windowStart = Date.now(); count = 0; }
      const room = rooms.get(roomId);
      if (++count > 120 || !room || room.size !== 2 || !data || typeof data !== 'object') return reply(ack,{ok:false});
      const {type, payload} = data;
      if (!['offer','answer','ice'].includes(type) || !payload || typeof payload !== 'object') return reply(ack,{ok:false});
      if (Buffer.byteLength(JSON.stringify(payload)) > 65536) return reply(ack,{ok:false});
      if (type !== 'ice' && (payload.type !== type || typeof payload.sdp !== 'string')) return reply(ack,{ok:false});
      if (type === 'ice' && typeof payload.candidate !== 'string') return reply(ack,{ok:false});
      for (const peer of room) if (peer !== socket.id) ns.to(peer).emit('holo:signal',{type,payload});
      reply(ack,{ok:true});
    });
    socket.on('holo:leave', leave);
    socket.on('disconnect', leave);
  });
  return ns;
}
module.exports = { registerHoloConnect };
