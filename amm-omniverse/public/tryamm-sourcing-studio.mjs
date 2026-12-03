import {evaluateWorkflow} from './tryamm-sourcing-workflows.mjs'
const modules=[
 ['ipShield','Quantum IP Shield',{nda:false,nnn:false,ownership:false,recipientApproval:false}],
 ['supplierPassport','Quantum Supplier Passport',{supplier:'Example supplier',identity:false,insurance:false,compliance:false,capacity:false}],
 ['sampleExchange','Quantum Sample Exchange',{sample:'Example sample',quantity:5,unitCostCents:2000}],
 ['toolingVault','Quantum Tooling Vault',{tooling:'Example mold',owner:'Example owner',ownershipEvidence:false,custodyEvidence:false,returnTerms:false}],
 ['privateLabel','Quantum Private Label Factory',{brand:'Example brand',units:100,evidence:{}}],
 ['supplierAuction','Quantum Supplier Auction',{units:100,maxUnitCents:1200,bids:[{id:'Example A',unitCents:900,moq:100,leadDays:14,documentsReviewed:false},{id:'Example B',unitCents:800,moq:500,leadDays:10,documentsReviewed:false}]}],
 ['qualityGuardian','Quantum Quality Guardian',{inspected:100,defects:2,maxDefectPercent:3}],
 ['tariffOracle','Quantum Tariff Oracle',{customsValueCents:100000,assumedRatePercent:10}],
 ['purchasingAlliance','Quantum Global Purchasing Alliance',{moq:100,requests:[{id:'Example A',units:40},{id:'Example B',units:60}]}],
 ['supplyTwin','Quantum Supply Twin',{units:100,sellableUnits:90,salePriceCents:2000,landedCostCents:100000,fulfillmentCents:100,feeBps:300,marginBps:2000}],
 ['antiCounterfeit','Quantum Anti-Counterfeit Passport',{product:'Example SKU',lot:'Example lot',digest:''}],
 ['reorderAI','Quantum Reorder AI',{dailySales:10,leadDays:7,safetyUnits:20,onHand:40,incoming:10}]
]
const root=document.getElementById('quantum-sourcing-studio')
if(root){
 const select=document.createElement('select');select.id='sourcing-module';select.setAttribute('aria-label','Sourcing workflow');select.style.cssText='min-height:48px;width:100%;font:inherit'
 const fields=document.createElement('div');fields.className='calc'
 const result=document.createElement('pre');result.setAttribute('role','status');result.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere;background:#061f27;padding:12px;border-radius:10px'
 const run=document.createElement('button');run.className='action';run.type='button';run.textContent='RUN WORKFLOW CHECK'
 let readers=[]
 const labelText=k=>k.replace(/([A-Z])/g,' $1').replace(/^./,c=>c.toUpperCase())
 function render(){
  fields.replaceChildren();result.textContent='Scenario ready. Inputs are not verified evidence.';readers=[]
  const item=modules.find(m=>m[0]===select.value)
  for(const [key,value] of Object.entries(item[2])){
   const label=document.createElement('label');label.textContent=labelText(key)
   const complex=typeof value==='object';const input=document.createElement(complex?'textarea':'input')
   if(complex){input.value=JSON.stringify(value,null,2);input.rows=6;input.style.cssText='width:100%;min-height:100px'}
   else if(typeof value==='boolean'){input.type='checkbox';input.checked=value;input.style.width='24px'}
   else{input.type=typeof value==='number'?'number':'text';input.value=String(value);if(input.type==='number')input.step='any'}
   label.append(input);fields.append(label)
   readers.push(()=>[key,complex?JSON.parse(input.value):typeof value==='boolean'?input.checked:typeof value==='number'?(input.value.trim()===''?NaN:Number(input.value)):input.value])
  }
 }
 for(const [id,name] of modules){const opt=document.createElement('option');opt.value=id;opt.textContent=name;select.append(opt)}
 select.addEventListener('change',render)
 run.addEventListener('click',()=>{try{const r=evaluateWorkflow(select.value,Object.fromEntries(readers.map(f=>f())));result.textContent=JSON.stringify(r,null,2)}catch(e){result.textContent='Review inputs: '+(e instanceof Error?e.message:'Invalid scenario')}})
 root.append(select,fields,run,result);render()
}
