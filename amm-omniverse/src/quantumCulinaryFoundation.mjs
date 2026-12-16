// Dependency-free culinary foundation. No payment or appliance authority.
export const engines = Object.freeze([
'Pantry Guardian','Grocery Optimizer','Adaptive Kitchen','Family Recipes','Chef Marketplace','Restaurant Simulator','Food Safety Guardian','Culinary Translator','Recipe Scanner','Culinary Heritage','Flavor Intelligence','Food Network','HospitalityVerse','Culinary App Factory','Culinary Business-in-a-Box']);
export const soulBlend = Object.freeze({id:'soul-blend-v1',servings:4,rights:'original',ingredients:Object.freeze({'garlic powder':2,'onion powder':2,'smoked paprika':2,'thyme':1,'cayenne':0.25,'black pepper':0.5}),unit:'tsp',steps:Object.freeze(['Measure ingredients into a clean dry bowl.','Mix thoroughly.','Store in a labeled airtight container.'])});
export function scaleBlend(servings) {
 if (!Number.isInteger(servings)||servings<1||servings>100) throw new RangeError('Invalid servings');
 return Object.fromEntries(Object.entries(soulBlend.ingredients).map(([k,v])=>[k,v*servings/4]));
}
export function groceryPlan(items,owned,budgetCents) {
 if (!Number.isSafeInteger(budgetCents)||budgetCents<0) throw new RangeError('Invalid budget');
 const missing=items.filter(x=>!owned.includes(x.name));
 const unknown=missing.filter(x=>!Number.isSafeInteger(x.cents)||x.cents<0);
 const knownTotal=missing.filter(x=>!unknown.includes(x)).reduce((s,x)=>s+x.cents,0);
 if(!Number.isSafeInteger(knownTotal)) throw new RangeError('Total overflow');
 return {missing,knownTotal,unknown:unknown.map(x=>x.name),withinBudget:unknown.length?null:knownTotal<=budgetCents};
}
export function lesson(mode,step=0) {
 if(!['home','game'].includes(mode)||!Number.isInteger(step)||step<0||step>=soulBlend.steps.length) throw new RangeError('Invalid lesson');
 return {recipeId:soulBlend.id,mode,step,instruction:soulBlend.steps[step],simulated:mode==='game',realPayments:false};
}
export function publicationGate({rights,reviewed,allergensReviewed}={}) {
 return ['original','licensed','public-domain'].includes(rights)&&reviewed===true&&allergensReviewed===true;
}
