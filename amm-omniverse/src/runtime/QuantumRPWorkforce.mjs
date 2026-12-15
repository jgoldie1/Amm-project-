import {startStoreVisit,advanceStoreVisit} from './QuantumRPStorefront.mjs';
const roles=Object.freeze({receptionist:Object.freeze(['enter','browse','exit']),sales:Object.freeze(['select','review','back','exit']),host:Object.freeze(['exit'])});
export const RP_WORKFORCE_ROLES=Object.freeze(Object.keys(roles));
// Local simulation only: no identity, authorization, real sales or AI provider calls.
export function startWorkforceVisit(){return startStoreVisit();}
export function applyWorkforceInteraction(state,{role,event,productId}={}){
 if(!Object.hasOwn(roles,role)||!roles[role].includes(event))throw Error('Role cannot perform this interaction');
 const next=advanceStoreVisit(state,event,productId);
 return Object.freeze({visit:next,role,simulated:true,externalActionAuthorized:false,paymentAuthorized:false});
}
export function completeCustomerSimulation(state){return advanceStoreVisit(state,'finish');}
