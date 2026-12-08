// TRYAMM original advisory simulation. No physical device or life-support control.
const bounds={hours:[1,168],solarKW:[0,100000],backupKW:[0,100000],demandKW:[0,100000],capacityKWh:[0,1000000],storedKWh:[0,1000000],sunFraction:[0,1],waterLiters:[0,1000000],dailyWaterUse:[0,1000000],recycleFraction:[0,.95]};
export function simulatePlanetaryResources(input){
 if(!input||typeof input!=='object'||!['earth','moon','mars'].includes(input.world))throw Error('Invalid world');
 for(const [key,[min,max]] of Object.entries(bounds))if(typeof input[key]!=='number'||!Number.isFinite(input[key])||input[key]<min||input[key]>max)throw Error('Invalid '+key);
 if(input.storedKWh>input.capacityKWh)throw Error('Storage exceeds capacity');
 const generation=(input.solarKW*input.sunFraction+input.backupKW)*input.hours;
 const demand=input.demandKW*input.hours;
 const direct=Math.min(generation,demand),surplus=generation-direct;
 const charged=Math.min(input.capacityKWh-input.storedKWh,surplus*.9);
 const discharged=Math.min(input.storedKWh,(demand-direct)/.9);
 const delivered=direct+discharged*.9;
 const finalStorage=input.storedKWh+charged-discharged;
 const losses=charged/.9-charged+discharged*.1;
 const curtailed=surplus-charged/.9;
 const waterDemand=input.dailyWaterUse*input.hours/24;
 const netWater=waterDemand*(1-input.recycleFraction);
 const waterShortfall=Math.max(0,netWater-input.waterLiters);
 const recommendations=[];
 if(delivered<demand-1e-8)recommendations.push('Simulate additional independently supplied power or reduce nonessential demand.');
 if(waterShortfall>0)recommendations.push('Review water inventory, recovery assumptions and resupply requirements.');
 if(curtailed>1e-8)recommendations.push('Evaluate additional storage capacity or flexible demand.');
 if(!recommendations.length)recommendations.push('Scenario balance passes; validate inputs and time-varying conditions independently.');
 return {world:input.world,generationKWh:generation,demandKWh:demand,deliveredKWh:delivered,unservedKWh:Math.max(0,demand-delivered),finalStorageKWh:finalStorage,lossesKWh:losses,curtailedKWh:Math.max(0,curtailed),waterDemandLiters:waterDemand,waterShortfallLiters:waterShortfall,remainingWaterLiters:Math.max(0,input.waterLiters-netWater),recommendations,adviceMode:'deterministic-rules',simulationOnly:true,physicalControl:false,lifeSupportCertified:false};
}
export default function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='POST')return res.status(405).json({error:'Method not allowed'});
 try{
 if(typeof req.body==='string'&&req.body.length>4096)return res.status(413).json({error:'Request too large'});
 return res.status(200).json(simulatePlanetaryResources(typeof req.body==='string'?JSON.parse(req.body):req.body));
 }catch{return res.status(400).json({error:'Invalid simulation scenario'});}
}
