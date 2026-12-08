// TRYAMM QPOS original advisory simulation. No real hardware or energy control.
export const PLANETS=Object.freeze({earth:{irradiance:1000,wind:true},moon:{irradiance:1361,wind:false},mars:{irradiance:590,wind:false}});
export function simulatePlanetaryEnergy(input){
 if(!input||!Object.hasOwn(PLANETS,input.planet))throw Error('Invalid planet');
 const limits={solarArea:100000,solarEfficiency:1,sunFraction:1,windKW:100000,backupKW:100000,loadKW:100000,batteryCapacity:1000000,batteryStored:1000000,batteryLimitKW:100000,hours:24};
 const x={};for(const [k,max] of Object.entries(limits)){const v=input[k];if(typeof v!=='number'||!Number.isFinite(v)||v<0||v>max)throw Error('Invalid '+k);x[k]=v;}
 if(x.hours<=0||x.batteryStored>x.batteryCapacity)throw Error('Invalid storage or duration');
 if(!PLANETS[input.planet].wind&&x.windKW!==0)throw Error('Wind unavailable in this simplified planetary model');
 const solar=PLANETS[input.planet].irradiance*x.solarArea*x.solarEfficiency*x.sunFraction/1000*x.hours;
 const generation=solar+(x.windKW+x.backupKW)*x.hours;
 const demand=x.loadKW*x.hours;
 const direct=Math.min(generation,demand);
 const remaining=demand-direct,surplus=generation-direct;
 const discharge=Math.min(x.batteryStored,remaining/.9,x.batteryLimitKW*x.hours);
 const charge=Math.min(surplus,(x.batteryCapacity-x.batteryStored)/.9,x.batteryLimitKW*x.hours);
 const stored=x.batteryStored-discharge+charge*.9,served=direct+discharge*.9,loss=.1*(charge+discharge),curtailed=surplus-charge;
 const balance=generation+x.batteryStored-served-stored-loss-curtailed;
 const advice=served+1e-8<demand?['Reduce nonessential simulated demand','Evaluate additional available generation or storage']:curtailed>0?['Evaluate flexible loads or additional storage']:['Maintain reserve and evaluate adverse weather scenarios'];
 return {planet:input.planet,generationKWh:generation,demandKWh:demand,servedKWh:served,shortfallKWh:Math.max(0,demand-served),storedKWh:stored,lossKWh:loss,curtailedKWh:curtailed,balanceErrorKWh:balance,advice,mode:'offline-equation-based-advice',hardwareControl:false,physicalPerformanceVerified:false};
}
export default function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='POST')return res.status(405).json({error:'Method not allowed'});
 try{if(typeof req.body==='string'&&req.body.length>4096)return res.status(413).json({error:'Request too large'});return res.status(200).json(simulatePlanetaryEnergy(typeof req.body==='string'?JSON.parse(req.body):req.body));}
 catch{return res.status(400).json({error:'Invalid planetary scenario'});}
}
