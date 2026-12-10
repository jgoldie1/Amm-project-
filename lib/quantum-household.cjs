'use strict';
// Presentation-independent simulation; no physical device control.
function interact(state, action, authorized) {
  if (authorized !== true) throw new Error('Access denied');
  if (!state || typeof state.light !== 'boolean' || typeof state.tv !== 'boolean' || !Number.isInteger(state.food) || state.food < 0 || !Number.isInteger(state.energy) || state.energy < 0 || state.energy > 100) throw new TypeError('Invalid household state');
  switch (action) {
    case 'light': return {...state,light:!state.light};
    case 'tv': return {...state,tv:!state.tv};
    case 'eat': if(state.food>0) return {...state,food:state.food-1,energy:Math.min(100,state.energy+10)}; break;
    case 'sleep': return {...state,energy:100};
    case 'work': if(state.energy>=10) return {...state,energy:state.energy-10}; break;
  }
  throw new Error('Interaction denied');
}
module.exports={interact};
