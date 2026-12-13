import {QPH_COMMAND_KEYS} from './quantumKeyboard.ts';
export const HOLO_QPH_KEYS=Object.freeze([...QPH_COMMAND_KEYS.map(k=>Object.freeze({id:k.command,label:k.symbol+' '+k.command,value:k.symbol+' '})),...Array.from('abcdefghijklmnopqrstuvwxyz0123456789_-#').map(k=>Object.freeze({id:k,label:k,value:k})),{id:'Space',label:'Space',value:' '},{id:'Enter',label:'New line',value:'\n'},{id:'Backspace',label:'Backspace',value:''}]);
export function applyHoloQphKey(source:string,keyId:string,start=source.length,end=start){
 if(typeof source!=='string'||source.length>8192||!Number.isInteger(start)||!Number.isInteger(end)||start<0||end<start||end>source.length)throw Error('Invalid source selection');
 const key=HOLO_QPH_KEYS.find(k=>k.id===keyId);if(!key)throw Error('Unsupported key');
 // Do not split supplementary script characters at selection boundaries.
 const split=(p:number)=>p>0&&p<source.length&&/[\uD800-\uDBFF]/.test(source[p-1])&&/[\uDC00-\uDFFF]/.test(source[p]);
 if(split(start)||split(end))throw Error('Invalid Unicode selection');
 const before=source.slice(0,start),after=source.slice(end);
 const head=keyId==='Backspace'?(start===end?Array.from(before).slice(0,-1).join(''):before):before+key.value;
 const next=head+after;
 if(next.length>8192||next.split(/\r?\n/).length>128)throw Error('Source exceeds QPH limits');
 return {source:next,caret:head.length};
}
