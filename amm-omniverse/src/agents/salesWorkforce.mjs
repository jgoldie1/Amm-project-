// Original TRYAMM deterministic sales workflow. Catalog supplied by trusted application code.
export function prepareSalesDraft(input,catalog,products,priceFor){
 if(!input||typeof input!=='object'||Array.isArray(input))throw Error('Invalid request');
 const {templateId,packageBase,productIds,businessName}=input;
 if(typeof businessName!=='string'||!businessName.trim()||businessName.length>100)throw Error('Invalid business name');
 const template=catalog.find(t=>t.id===templateId);
 if(!template||![49,149,299].includes(packageBase)||!Array.isArray(productIds)||productIds.length>11||new Set(productIds).size!==productIds.length)throw Error('Invalid selection');
 const base=priceFor(template.id)+(packageBase-49)*100;
 const items=[{id:template.id,name:template.name+' website package',priceCents:base}];
 for(const id of productIds){const p=products.find(p=>p.id===id);if(!p)throw Error('Unknown product');items.push({id:p.id,name:p.name,priceCents:p.priceCents})}
 if(items.some(i=>!Number.isSafeInteger(i.priceCents)||i.priceCents<0))throw Error('Invalid catalog price');
 const totalCents=items.reduce((sum,i)=>sum+i.priceCents,0);
 if(!Number.isSafeInteger(totalCents))throw Error('Invalid total');
 return {businessName:businessName.trim(),agent:'ARIA',items,totalCents,currency:'USD',status:'proposal-draft',steps:['qualify customer requirements','review scope and domain ownership','prepare sample deliverables','verify accessibility and fulfillment','obtain customer approval'],purchaseEnabled:false,paymentCollected:false,deliveryVerified:false};
}
export const employeeOffers=Object.freeze([
 {id:'sales',name:'ARIA Sales Assistant',role:'business',priceCents:4900},
 {id:'engineer',name:'NOVA Development Assistant',role:'engineering',priceCents:14900},
 {id:'marketing',name:'Marketing Assistant',role:'marketing',priceCents:9900},
 {id:'research',name:'Market Research Assistant',role:'finance',priceCents:4900},
 {id:'quality',name:'Quality Assurance Assistant',role:'quality',priceCents:9900}
].map(x=>Object.freeze({...x,interval:'month',status:'preview',purchaseEnabled:false})));
export function employeeMarketplaceDraft(id){const offer=employeeOffers.find(x=>x.id===id);if(!offer)throw Error('Unknown employee');return {...offer,rank:'trainee',humanReviewRequired:true,financialAuthority:false,productionAuthority:false}}
