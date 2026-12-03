import {evaluatePassWorkflow} from './tryamm-ai-pass-workflows.mjs'
const examples=[
 ['holdAssistant','Quantum Hold Assistant',{estimatedWaitMinutes:45,preferredWaitMinutes:10}],
 ['concierge','AI PASS Universal Concierge',{service:'retail',partners:[{id:'DEMO-P1',service:'retail',agreementReviewed:true}]}],
 ['resolutionTracker','Quantum Resolution Tracker',{currentHour:50,cases:[{id:'DEMO-C1',status:'open',openedHour:20}]}],
 ['agentMarketplace','Human Agent Marketplace',{skill:'support',agents:[{id:'DEMO-A1',skill:'support',trainingReviewed:true,available:true}]}],
 ['accessibilityConcierge','Quantum Accessibility Concierge',{preferences:['captions','large-controls']}],
 ['holoPass','HoloPASS',{customerConsent:true,agentConsent:false,privateSessionReview:false,deviceReview:false}],
 ['translation','Quantum Translation',{sourceLanguage:'English',targetLanguage:'Spanish'}],
 ['businessWidget','AI PASS Business Widget',{partnerReference:'DEMO-001'}],
 ['serviceGuardian','Quantum Service Guardian',{reviewAfterHours:24,cases:[{id:'DEMO-C1',ageHours:30,status:'open',complaint:false}]}],
 ['enterpriseApi','AI PASS Enterprise API',{partnerAgreement:false,identityReview:false,scopeReview:false,rateLimitReview:false,retentionReview:false,securityReview:false}],
 ['familyAssistant','Quantum Family Assistant',{memberReference:'DEMO-MEMBER',memberConsent:false,authorityReview:false,scopeReview:false}],
 ['workforceAcademy','AI PASS Workforce Academy',{completed:['privacy','accessibility']}]
]
const root=document.getElementById('pass-workflow-lab')
if(root){
 const select=document.createElement('select');select.id='pass-workflow-selection';select.setAttribute('aria-label','AI PASS workflow')
 for(const [id,title] of examples){const option=document.createElement('option');option.value=id;option.textContent=title;select.append(option)}
 const label=document.createElement('label');label.htmlFor=select.id;label.textContent='Choose a workflow'
 const fields=document.createElement('div'),inputs=new Map()
 const out=document.createElement('pre');out.setAttribute('role','status');out.style.overflowWrap='anywhere'
 function render(){fields.replaceChildren();inputs.clear();const entry=examples.find(e=>e[0]===select.value);for(const [key,value] of Object.entries(entry[2])){const label=document.createElement('label');label.textContent=key.replace(/([A-Z])/g,' $1');let input;if(typeof value==='object'){input=document.createElement('textarea');input.value=JSON.stringify(value,null,2);input.rows=5}else{input=document.createElement('input');input.type=typeof value==='boolean'?'checkbox':typeof value==='number'?'number':'text';if(input.type==='checkbox')input.checked=value;else input.value=String(value)}if(input.type!=='checkbox'){input.style.width='100%';input.style.minHeight='48px';input.style.boxSizing='border-box';input.style.font='inherit'}label.append(input);fields.append(label);inputs.set(key,{input,value})}out.textContent='Ready for a synthetic practice scenario.'}
 select.addEventListener('change',render)
 const run=document.createElement('button');run.type='button';run.textContent='RUN AI PASS WORKFLOW CHECK';run.addEventListener('click',()=>{try{const data=Object.fromEntries([...inputs].map(([key,{input,value}])=>[key,typeof value==='object'?JSON.parse(input.value):typeof value==='boolean'?input.checked:typeof value==='number'?(input.value.trim()===''?NaN:Number(input.value)):input.value]));out.textContent=JSON.stringify(evaluatePassWorkflow(select.value,data),null,2)}catch(e){out.textContent=e.message}})
 root.append(label,select,fields,run,out);render()
}
