'use strict';
// Fictional gameplay values only; not medical advice or physical stimulation.
function condition(state,event){
  if(!state||!['pain','energy'].every(k=>Number.isInteger(state[k])&&state[k]>=0&&state[k]<=100))throw new TypeError('Invalid condition');
  switch(event){
    case 'exertion':return {...state,energy:Math.max(0,state.energy-10)};
    case 'simulated-injury':return {...state,pain:Math.min(100,state.pain+20)};
    case 'rest':return {...state,energy:Math.min(100,state.energy+10),pain:Math.max(0,state.pain-5)};
    default:throw new Error('Unknown event');
  }
}
function feedback(pain,enabled,cap=0){
  if(!Number.isInteger(pain)||pain<0||pain>100||!Number.isFinite(cap)||cap<0||cap>0.25)throw new TypeError('Invalid feedback');
  return {visual:enabled===true?pain/100:0,haptic:0};
}
module.exports={condition,feedback};
