// Deterministic, advisory triage. No external AI calls or ticket mutations.
export function adviseSupportTriage(category){
 const routing={
  'website-setup':{queue:'website-support',priority:'routine',role:'senior-ticket-agent'},
  technical:{queue:'engineering-review',priority:'elevated',role:'ticket-supervisor'},
  accessibility:{queue:'accessibility-support',priority:'elevated',role:'ticket-supervisor'},
  billing:{queue:'financial-human-review',priority:'sensitive',role:'support-admin'},
  other:{queue:'human-review',priority:'unclassified',role:'ticket-supervisor'}
 }
 return {...((typeof category==='string'&&Object.hasOwn(routing,category)?routing[category]:routing.other)),advisoryOnly:true,humanReviewRequired:true,automaticAssignment:false,paymentAuthority:false}
}
