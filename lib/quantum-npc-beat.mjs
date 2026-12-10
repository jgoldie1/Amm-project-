// Original conversation context and beat timing; no inference, synthesis or persistent personal data.
export function appendDialogue(history,role,message){
 if(!Array.isArray(history)||history.length>12||!['player','npc'].includes(role)||typeof message!=='string'||!message.trim()||message.length>1000)throw new RangeError('Invalid dialogue');
 const turns=Array.from(history,t=>{if(!t||!['player','npc'].includes(t.role)||typeof t.message!=='string'||!t.message.trim()||t.message.length>1000)throw new RangeError('Invalid history');return {role:t.role,message:t.message};});
 if(turns.length&&turns.at(-1).role===role)throw new Error('Expected alternating turn');
 return [...turns,{role,message:message.trim()}].slice(-12);
}
export function beatTimeline({bpm=120,bars=4,beatsPerBar=4}={}){
 if(!Number.isFinite(bpm)||bpm<40||bpm>240||!Number.isInteger(bars)||bars<1||bars>32||!Number.isInteger(beatsPerBar)||beatsPerBar<1||beatsPerBar>8)throw new RangeError('Invalid beat settings');
 return Array.from({length:bars*beatsPerBar},(_,i)=>({beat:i,offsetMs:i*60000/bpm,accent:i%beatsPerBar===0}));
}
