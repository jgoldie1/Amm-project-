// Selection policy only: never grants ownership or executes item actions.
export const careerKinds=Object.freeze({mechanic:['tool'],filmmaker:['media','tool'],athlete:['sports'],merchant:['business','tool'],driver:['vehicle','tool'],medical:['tool'],performer:['media','clothing']});
export function equipmentSlots(items,preferred=[],career='',limit=4){
 if(!Array.isArray(items)||!Array.isArray(preferred))return [];
 const max=limit===8?8:4;
 const eligible=new Map();
 for(const item of items)if(item&&typeof item.id==='string'&&item.id&&Number.isSafeInteger(item.quantity)&&item.quantity>0&&item.quickSlotCompatible===true&&!eligible.has(item.id))eligible.set(item.id,item);
 const kinds=Object.hasOwn(careerKinds,career)?careerKinds[career]:[];
 const ids=[...new Set([...preferred,...[...eligible.values()].filter(x=>kinds.includes(x.kind)).map(x=>x.id),...eligible.keys()])];
 return ids.filter(id=>eligible.has(id)).slice(0,max).map(id=>eligible.get(id));
}
export function panelState(state,action){
 if(!['closed','minimized','expanded'].includes(state))return 'closed';
 if(action==='close')return 'closed';
 if(action==='minimize'&&state==='expanded')return 'minimized';
 if(action==='restore'&&state==='minimized'||action==='open')return 'expanded';
 return state;
}
export function attachmentRequest(items,id,characterId,socket){
 const item=Array.isArray(items)&&items.find(x=>x?.id===id&&Number.isSafeInteger(x.quantity)&&x.quantity>0);
 if(!item||typeof characterId!=='string'||!characterId.trim()||!['hand','back','head','body'].includes(socket)||!['tool','clothing','media','sports'].includes(item.kind))return null;
 return {assetId:id,characterId,socket,status:'requested',requiresRuntimeValidation:true};
}
