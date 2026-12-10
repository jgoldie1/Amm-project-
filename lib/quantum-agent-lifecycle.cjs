'use strict';
// Pure pilot policy. Events and state must originate from a trusted server.
function transition(state, event) {
  if (!state || !['idle','working','review','off-duty'].includes(state.mode) || !Number.isSafeInteger(state.rewards) || state.rewards < 0 || !Array.isArray(state.completed)) throw new TypeError('Invalid state');
  if (!event || typeof event.type !== 'string') throw new TypeError('Invalid event');
  if (event.type === 'assign' && ['idle','off-duty'].includes(state.mode) && typeof event.id === 'string' && event.id && !state.completed.includes(event.id)) return {...state,mode:'working',assignment:event.id};
  if (event.type === 'submit' && state.mode === 'working' && event.id === state.assignment) return {...state,mode:'review'};
  if (event.type === 'reject' && state.mode === 'review' && event.id === state.assignment) return {...state,mode:'working'};
  if (event.type === 'accept' && state.mode === 'review' && event.id === state.assignment && event.verified === true && !state.completed.includes(event.id) && state.rewards < Number.MAX_SAFE_INTEGER) return {...state,mode:'off-duty',assignment:null,rewards:state.rewards+1,completed:[...state.completed,event.id]};
  throw new Error('Transition denied');
}
module.exports = { transition };
