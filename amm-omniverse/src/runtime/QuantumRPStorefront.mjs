// Local roleplay only. No payment, inventory reservation, or network authority.
const products=Object.freeze([
 Object.freeze({id:'demo-single',title:'Demo single',credits:10}),
 Object.freeze({id:'demo-album',title:'Demo album',credits:50}),
 Object.freeze({id:'demo-merch',title:'Demo merchandise',credits:30})
]);
export const RP_PRODUCTS=products;
export function startStoreVisit(){return Object.freeze({stage:'entrance',basket:Object.freeze([]),simulation:true,paymentAuthorized:false});}
export function advanceStoreVisit(state,event,productId){
 if(!state||state.simulation!==true||!Array.isArray(state.basket))throw Error('Invalid simulation');
 const allowed={entrance:['enter'],greeting:['browse','exit'],browsing:['select','review','exit'],review:['back','finish','exit'],finished:[]};
 if(!allowed[state.stage]?.includes(event))throw Error('Invalid interaction');
 let stage=state.stage,basket=[...state.basket];
 if(event==='enter')stage='greeting';
 if(event==='browse'||event==='back')stage='browsing';
 if(event==='select'){if(!products.some(p=>p.id===productId)||basket.length>=10)throw Error('Invalid selection');basket.push(productId)}
 if(event==='review'){if(!basket.length)throw Error('Empty basket');stage='review'}
 if(event==='finish'||event==='exit'){stage='finished';if(event==='exit')basket=[]}
 return Object.freeze({stage,basket:Object.freeze(basket),simulation:true,paymentAuthorized:false});
}
