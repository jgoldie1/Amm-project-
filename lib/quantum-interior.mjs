// TRYAMM synthetic interior topology; not rendered geometry or physical elevator control.
export function planInterior(floors=3){
 if(!Number.isInteger(floors)||floors<1||floors>12)throw new RangeError('Invalid floors');
 return {floors:Array.from({length:floors},(_,i)=>({level:i,rooms:['corridor','room-a','room-b'],stairsTo:[i-1,i+1].filter(n=>n>=0&&n<floors),elevator:true})),entranceFloor:0,runtimeVerified:false,publishApproved:false};
}
export function elevatorStep(state,event,floors){
 planInterior(floors);
 if(!state||!Number.isInteger(state.floor)||state.floor<0||state.floor>=floors||!['OPEN','CLOSED','MOVING'].includes(state.phase))throw new Error('Invalid state');
 if(state.phase==='MOVING'){
 if(!Number.isInteger(state.target)||state.target<0||state.target>=floors||state.target===state.floor)throw new Error('Invalid target');
 if(event?.type==='ARRIVE')return {floor:state.target,phase:'CLOSED',target:null};
 }else if(state.target==null){
 if(state.phase==='OPEN'&&event?.type==='CLOSE')return {floor:state.floor,phase:'CLOSED',target:null};
 if(state.phase==='CLOSED'&&event?.type==='OPEN')return {floor:state.floor,phase:'OPEN',target:null};
 if(state.phase==='CLOSED'&&event?.type==='SELECT'&&Number.isInteger(event.floor)&&event.floor>=0&&event.floor<floors&&event.floor!==state.floor)return {floor:state.floor,phase:'MOVING',target:event.floor};
 }
 throw new Error('Invalid transition');
}
