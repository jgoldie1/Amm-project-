// Internal integration candidates. Do not publish business or likeness without approval.
import {SCULPTIFY_STREETVERSE_SAN_DIEGO,SCULPTIFY_SAN_DIEGO_MISSIONS} from './data/sculptifySanDiegoStreetVerse'
export const businessRpgPilots = [
 {id:'lateasia-beauty',business:'LaTeasia Beauty House',world:'Tampa',role:'Beauty receptionist',missions:['Welcome a virtual client','Practice a salon consultation','Complete a simulated appointment']},
 {id:'sculptify',business:'Sculptify Ltd',world:'San Diego',role:'Showroom assistant',missions:['Welcome a virtual visitor','Practice a product presentation','Complete a simulated showroom visit']},
 {id:'march-lewis',business:'March & Lewis Staffing',world:null,role:'Training interviewer',missions:['Attend a simulated job fair','Practice an interview','Complete onboarding practice']}
].map(p=>({...p,enabled:false,websiteUrl:p.id==='lateasia-beauty'?'/lateasia-beauty-house.html':null,worldRoute:p.id==='sculptify'?SCULPTIFY_STREETVERSE_SAN_DIEGO.route:null,characterAsset:null,diagnosticAsset:p.id==='lateasia-beauty'?'/tryamm-assets/meshy/characters/LaTeasia_Monroe_7_Motions_Diagnostic.glb':null,existingMissionIds:p.id==='sculptify'?SCULPTIFY_SAN_DIEGO_MISSIONS.map(m=>m.id):[],requiresOwnerApproval:true,requiresAssetRights:true,realPayments:false,realHiring:false}))
export function getBusinessRpgPilot(id:string){return businessRpgPilots.find(p=>p.id===id)}
