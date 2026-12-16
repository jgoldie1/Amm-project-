import {evaluatePassWorkflow} from './tryamm-ai-pass-workflows.mjs';
export const beautyServices=Object.freeze([
 {id:'hair',label:'Hair styling and consultation',minutes:60},
 {id:'locs',label:'Braids and loc maintenance consultation',minutes:90},
 {id:'makeup',label:'Makeup consultation',minutes:45},
 {id:'manicure',label:'Manicure',minutes:45},
 {id:'pedicure',label:'Pedicure',minutes:60},
 {id:'esthetics',label:'Esthetics consultation',minutes:45},
 {id:'grooming',label:'Grooming consultation',minutes:45},
]);
export function draftAppointment(input, today){
 const service=beautyServices.find(s=>s.id===input.service);
 if(!service)throw Error('Choose a service');
 const date=input.date,time=input.time;
 if(typeof date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(Date.parse(date+'T00:00:00Z'))||new Date(date+'T00:00:00Z').toISOString().slice(0,10)!==date||date<today)throw Error('Choose a valid future or current date');
 if(typeof time!=='string'||!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time))throw Error('Choose a valid time');
 if(!['tampa','chicago','undecided'].includes(input.location))throw Error('Choose a preferred area');
 const assistance=evaluatePassWorkflow('accessibilityConcierge',{preferences:input.preferences??[]});
 return {service:service.label,estimatedMinutes:service.minutes,date,time,location:input.location,preferences:assistance.requested,status:'draft-not-submitted',availabilityVerified:false,appointmentBooked:false,paymentCollected:false,contacted:false};
}
export function appointmentSummary(draft){return ['BEAUTY HOUSE — APPOINTMENT REQUEST DRAFT',draft.service,'Preferred area: '+draft.location,'Preferred local date/time: '+draft.date+' '+draft.time,'Estimated duration: '+draft.estimatedMinutes+' minutes','Preferences: '+(draft.preferences.join(', ')||'none selected'),'Not submitted or confirmed. Ask the salon directly about availability, pricing and service eligibility.'].join('\n')}
