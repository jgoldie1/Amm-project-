export const roles=Object.freeze(['Executive','Reception','Sales','Medical administration','Beauty','Logistics','Education','Entertainment','Real estate','Technical support','Legal administration','Accounting administration']);
export const plans=Object.freeze([{id:'academy',name:'HoloHuman Academy',monthlyCents:4900},{id:'secretary',name:'Virtual Secretary',monthlyCents:9900},{id:'suite',name:'Business Suite',monthlyCents:29900}].map(Object.freeze));
export function prepareServiceRequest({plan,role,company='',objective=''}={}){
 if(!plans.some(p=>p.id===plan)||!roles.includes(role)||typeof company!=='string'||company.length>120||typeof objective!=='string'||!objective.trim()||objective.length>1000)throw Error('invalid_request');
 return {schema:1,plan,role,company:company.trim(),objective:objective.trim(),status:'local_draft',submitted:false,paid:false,subscriptionActive:false,model:'temporary-symbolic-avatar',requiresHumanReview:true};
}
export function estimateMonthlyCents(counts){let sum=0;for(const p of plans){const n=counts?.[p.id]??0;if(!Number.isSafeInteger(n)||n<0||n>100000)throw Error('invalid_count');sum+=n*p.monthlyCents;}return sum;}
