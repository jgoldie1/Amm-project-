import {buildPropertyCutaway} from './quantum-property-cutaway.mjs';
const profiles=Object.freeze({apartment:['CAFE','MARKET','LOBBY','Living room','Bedroom','Kitchen'],hotel:['RECEPTION','RESTAURANT','LOUNGE','Guest suite','Guest room','Guest room'],retail:['SHOWROOM','SHOP','SERVICE','Retail unit','Showroom','Office'],office:['RECEPTION','CAFE','LOBBY','Office suite','Meeting room','Workspace'],transit:['TICKETS','CAFE','SERVICE','Staff office','Waiting room','Operations room']});
export const PROPERTY_TYPES=Object.freeze(Object.keys(profiles));
export function compilePropertyProject({type='apartment',title='Chicago-inspired concept',westFloors=4,eastFloors=5,showTransit=true}={}){
 if(!Object.hasOwn(profiles,type)||typeof title!=='string'||!title.trim()||title.length>100||![westFloors,eastFloors].every(n=>Number.isInteger(n)&&n>=1&&n<=5)||typeof showTransit!=='boolean')throw new Error('Invalid property specification');
 const base=buildPropertyCutaway(),parts=[];
 // The original west building has four floors. Clone its top floor for a fifth when requested.
 const all=[...base.parts,...base.parts.filter(p=>/^west-[a-z]+-3(?:-|$)/.test(p.id)).map(p=>({...p,id:p.id.replace(/^(west-[a-z]+-)3/,(_,prefix)=>prefix+'4'),y:p.y+3.4}))];
 for(const p of all){
 if(!showTransit&&p.level==='transit')continue;
 const m=p.id.match(/^(west|east)-[a-z]+-(\d+)(?:-(\d+))?$/);
 if(m&&Number(m[2])>=(m[1]==='west'?westFloors:eastFloors))continue;
 let label=p.label;
 if(m&&p.kind==='room'){const f=Number(m[2]),j=Number(m[3]);label=f===0?profiles[type][j]:profiles[type][3+j]+' '+(f+1)+'0'+(j+1);}
 if(m&&p.kind==='slab')label='Floor '+(Number(m[2])+1);
 parts.push({...p,label});
 }
 if(new Set(parts.map(p=>p.id)).size!==parts.length)throw new Error('Duplicate geometry');
 return {schemaVersion:1,title:title.trim(),type,site:base.site,parts,source:'TRYAMM_SYNTHETIC',runtimeVerified:false,publishApproved:false,commercialDeliveryAuthorized:false};
}
