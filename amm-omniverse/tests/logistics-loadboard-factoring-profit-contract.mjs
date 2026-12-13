import fs from 'node:fs'
const model=fs.readFileSync(new URL('../src/logistics/loadboardProfit.ts',import.meta.url),'utf8'),ui=fs.readFileSync(new URL('../src/components/FreightProfitCenter.tsx',import.meta.url),'utf8'),center=fs.readFileSync(new URL('../src/components/LogisticsFreightCommandCenter.tsx',import.meta.url),'utf8')
for(const x of ['calculateTripEconomics','loadedRpm','totalRpm','deadheadShare','estimateFactoringFee','LOAD_BOARD_DIRECTORY','FACTORING_DIRECTORY','LOGISTICS_PROFIT_GUARDRAILS'])if(!model.includes(x))throw new Error('Model missing '+x)
for(const x of ['Profit calculator','Load boards','Factoring / quick pay','Fuel cost','deadhead','Invoice fee estimate','Save load locally','EIA diesel/gasoline'])if(!ui.includes(x))throw new Error('UI missing '+x)
if(!center.includes('FreightProfitCenter'))throw new Error('Center integration missing')
console.log('TRYAMM load board + factoring + fuel/mile economics contract: PASS')
